import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';
import { from, switchMap, catchError, throwError } from 'rxjs';

let refreshInFlight: Promise<string> | null = null;

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.getAccessToken();
  const isAuthRequest = req.url.includes('/auth/login') || req.url.includes('/auth/register') || req.url.includes('/auth/refresh') || req.url.includes('/auth/logout');
  const request = token && !isAuthRequest ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(request).pipe(catchError(error => {
    if (error.status !== 401 || isAuthRequest || !token) return throwError(() => error);
    refreshInFlight ??= auth.refresh().finally(() => { refreshInFlight = null; });
    return from(refreshInFlight).pipe(
      switchMap(newToken => next(req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } }))),
      catchError(refreshError => {
        void auth.logout();
        void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
        return throwError(() => refreshError);
      })
    );
  }));
};
