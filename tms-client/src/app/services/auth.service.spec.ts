import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('stores the access token and decodes the current user role', async () => {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({
      sub: 'user-1',
      email: 'instructor@example.com',
      name: 'Instructor User',
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/role': 'Instructor',
    }));
    const token = `${header}.${payload}.signature`;

    const loginPromise = service.login({
      email: 'instructor@example.com',
      password: 'Password123!',
    });

    const loginRequest = httpMock.expectOne('/api/v1/auth/login');
    loginRequest.flush({ accessToken: token, refreshToken: 'refresh-token' });

    await loginPromise;

    expect(service.getAccessToken()).toBe(token);
    expect(service.hasRole('Instructor')).toBe(true);
    expect(service.currentUser()?.role).toBe('Instructor');
  });
});
