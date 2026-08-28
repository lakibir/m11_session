import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <main class="auth-page">
      <section class="auth-card">
        <p class="eyebrow">Training Management System</p>
        <h1>Welcome back</h1>
        <p class="muted">Sign in to access your courses and workspace.</p>
        <form (ngSubmit)="login()">
          <label for="login-email">Email</label>
          <input id="login-email" name="email" type="email" [(ngModel)]="email" required autocomplete="email" />
          <label for="login-password">Password</label>
          <input id="login-password" name="password" type="password" [(ngModel)]="password" required autocomplete="current-password" />
          <button type="submit" [disabled]="busy()">{{ busy() ? 'Signing in...' : 'Log in' }}</button>
        </form>
        <p class="auth-error" aria-live="polite">{{ error() }}</p>
        <p class="auth-switch">New here? <a routerLink="/register">Create an account</a></p>
      </section>
    </main>
  `,
  styles: [`
    :host { display: block; }
    .auth-page { min-height: 100vh; display: grid; place-items: center; padding: 1.5rem; background: #eef4f7; }
    .auth-card { width: min(100%, 26rem); padding: 2rem; background: white; border: 1px solid #d6e0e5; border-radius: 12px; box-shadow: 0 12px 32px rgba(31, 55, 68, .10); }
    h1 { margin: .25rem 0 .5rem; color: #183b4d; }
    .muted, .auth-switch { color: #526773; }
    label { display: block; margin: 1rem 0 .35rem; font-weight: 600; color: #294957; }
    input { width: 100%; box-sizing: border-box; padding: .75rem; border: 1px solid #b9cbd3; border-radius: 6px; font: inherit; }
    button { width: 100%; margin-top: 1.25rem; padding: .8rem 1rem; border: 0; border-radius: 6px; background: #0d6973; color: white; font-weight: 700; cursor: pointer; }
    button:disabled { opacity: .6; cursor: wait; }
    .auth-error { min-height: 1.5rem; color: #a33a32; }
    a { color: #0d6973; font-weight: 700; }
  `]
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  email = '';
  password = '';
  readonly busy = signal(false);
  readonly error = signal('');

  async login(): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.auth.login({ email: this.email, password: this.password });
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
      await this.router.navigateByUrl(returnUrl.startsWith('/') ? returnUrl : '/dashboard');
    } catch {
      this.error.set('Login failed. Check your credentials and try again.');
    } finally {
      this.busy.set(false);
    }
  }
}