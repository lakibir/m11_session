import { Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('TMS Identity Handshake');
  private readonly authService = inject(AuthService);
  private readonly http = inject(HttpClient);

  readonly email = signal('admin@example.com');
  readonly password = signal('Password123!');
  readonly status = signal('Not authenticated');
  readonly currentUser = this.authService.currentUser;
  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  async login(): Promise<void> {
    try {
      await this.authService.login({
        email: this.email(),
        password: this.password(),
      });

      this.status.set(
        `Authenticated as ${this.currentUser()?.displayName ?? 'unknown user'} (${this.currentUser()?.role ?? 'role'})`
      );
    } catch (error) {
      this.status.set('Login failed. Check the credentials or API status.');
      console.error('Login failed', error);
    }
  }

  async triggerXsrfWrite(): Promise<void> {
    if (!this.isAuthenticated()) {
      this.status.set('Login first so the HttpOnly auth cookie is sent.');
      return;
    }

    try {
      await this.http.post<void>('http://localhost:5000/api/v2/enrollments/1/approve', {}).toPromise();
      this.status.set('Mutating request sent with XSRF header attached.');
    } catch (error) {
      this.status.set('Write request failed. Inspect the Network tab for the X-XSRF-TOKEN header.');
      console.error('XSRF write failed', error);
    }
  }
}
