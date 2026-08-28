import { inject, signal, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

export interface TmsUser {
  id: string;
  email: string;
  displayName: string;
  roles: string[];
  role: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'Student' | 'Instructor';
}

export interface AuthResponse {
  accessToken: string;
  refreshToken?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private accessToken = signal<string | null>(null);
  currentUser = signal<TmsUser | null>(null);

  constructor() {
    const token = sessionStorage.getItem('tms_access_token');
    if (token) this.setToken(token);
  }

  getAccessToken(): string | null {
    return this.accessToken();
  }

  hasRole(role: string): boolean {
    const user = this.currentUser();
    return user?.roles.includes(role) || user?.roles.includes('Admin') || false;
  }

  async login(credentials: LoginRequest): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, credentials)
    );

    this.accessToken.set(res.accessToken);
    this.setToken(res.accessToken);
  }

  async register(request: RegisterRequest): Promise<void> {
    await firstValueFrom(this.http.post(`${environment.apiUrl}/auth/register`, request));
  }

  async refresh(): Promise<string> {
    const res = await firstValueFrom(this.http.post<AuthResponse>(`${environment.apiUrl}/auth/refresh`, {}, { withCredentials: true }));
    this.setToken(res.accessToken);
    return res.accessToken;
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post(`${environment.apiUrl}/auth/logout`, {}, { withCredentials: true }));
    } finally {
      sessionStorage.removeItem('tms_access_token');
      this.accessToken.set(null);
      this.currentUser.set(null);
    }
  }

  private setToken(token: string): void {
    const payload = this.decodeToken(token);
    if (!payload || typeof payload['exp'] !== 'number' || Number(payload['exp']) * 1000 <= Date.now()) {
      sessionStorage.removeItem('tms_access_token');
      this.accessToken.set(null);
      this.currentUser.set(null);
      return;
    }

    const roleClaim = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ?? payload['role'];
    const roles = Array.isArray(roleClaim) ? roleClaim : roleClaim ? [roleClaim] : [];
    this.accessToken.set(token);
    sessionStorage.setItem('tms_access_token', token);
    this.currentUser.set({
      id: String(payload['sub'] ?? payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ?? ''),
      email: String(payload['email'] ?? ''),
      displayName: String(payload['display_name'] ?? payload['name'] ?? payload['email'] ?? 'User'),
      roles: roles.map(String),
      role: String(roles[0] ?? 'Student'),
    });
  }

  private decodeToken(token: string): Record<string, unknown> | null {
    try {
      const segment = token.split('.')[1];
      if (!segment) return null;
      const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(normalized.padEnd(normalized.length + (4 - normalized.length % 4) % 4, '=')));
    } catch {
      return null;
    }
  }
}
