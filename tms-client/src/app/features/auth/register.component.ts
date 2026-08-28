import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, RegisterRequest } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  template: `
    <main class="auth-page">
      <section class="auth-card">
        <p class="eyebrow">Training Management System</p>
        <h1>Create your account</h1>
        <p class="muted">Choose the workspace that matches your account.</p>
        <form (ngSubmit)="register()">
          <div class="name-fields">
            <label>First name<input name="firstName" [(ngModel)]="form.firstName" required autocomplete="given-name" /></label>
            <label>Last name<input name="lastName" [(ngModel)]="form.lastName" required autocomplete="family-name" /></label>
          </div>
          <label for="register-email">Email</label>
          <input id="register-email" name="email" type="email" [(ngModel)]="form.email" required autocomplete="email" />
          <label for="register-role">Account type</label>
          <select id="register-role" name="role" [(ngModel)]="form.role" required>
            <option value="Student">Student</option>
            <option value="Instructor">Instructor</option>
          </select>
            <label for="register-password">Password</label>
            <input id="register-password" name="password" type="password" [(ngModel)]="form.password" required minlength="12" pattern="(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{12,}" autocomplete="new-password" />
            <small class="field-hint">Use at least 12 characters with an uppercase letter, number, and symbol.</small>
          <button type="submit" [disabled]="busy()">{{ busy() ? 'Creating account...' : 'Register' }}</button>
        </form>
        <p class="auth-message" [class.error]="!success()" aria-live="polite">{{ message() }}</p>
        <p class="auth-switch">Already registered? <a routerLink="/login">Log in</a></p>
      </section>
    </main>
  `,
  styles: [`
    :host { display: block; }
    .auth-page { min-height: 100vh; display: grid; place-items: center; padding: 1.5rem; background: #eef4f7; }
    .auth-card { width: min(100%, 30rem); padding: 2rem; background: white; border: 1px solid #d6e0e5; border-radius: 12px; box-shadow: 0 12px 32px rgba(31, 55, 68, .10); }
    h1 { margin: .25rem 0 .5rem; color: #183b4d; }
    .muted, .auth-switch { color: #526773; }
    .name-fields { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; }
    label { display: block; margin: 1rem 0 .35rem; font-weight: 600; color: #294957; }
    input, select { width: 100%; box-sizing: border-box; padding: .75rem; border: 1px solid #b9cbd3; border-radius: 6px; font: inherit; }
    button { width: 100%; margin-top: 1.25rem; padding: .8rem 1rem; border: 0; border-radius: 6px; background: #0d6973; color: white; font-weight: 700; cursor: pointer; }
    button:disabled { opacity: .6; cursor: wait; }
    .field-hint { display: block; margin-top: .35rem; color: #526773; font-size: .85rem; }
    .auth-message { min-height: 1.5rem; color: #1c7c54; }
    .auth-message.error { color: #a33a32; }
    a { color: #0d6973; font-weight: 700; }
    @media (max-width: 480px) { .name-fields { grid-template-columns: 1fr; gap: 0; } }
  `]
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  form: RegisterRequest = { firstName: '', lastName: '', email: '', password: '', role: 'Student' };
  readonly busy = signal(false);
  readonly success = signal(false);
  readonly message = signal('');

  async register(): Promise<void> {
    this.busy.set(true);
    this.success.set(false);
    this.message.set('');
    try {
      await this.auth.register(this.form);
      this.success.set(true);
      this.message.set('Registration successful. Redirecting to login...');
      await this.router.navigate(['/login']);
    } catch (error: unknown) {
      this.message.set(this.getErrorMessage(error));
    } finally {
      this.busy.set(false);
    }
  }

  private getErrorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) {
      return 'Registration failed. Check the API connection and try again.';
    }

    const errors = error.error?.errors;
    if (Array.isArray(errors) && errors.length > 0) {
      return errors.join(' ');
    }

    return error.error?.detail || 'Registration failed. Check the details and try again.';
  }
}