import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signout',
  template: `
    <main class="signout-page">
      <section class="signout-panel" aria-live="polite">
        @if (busy()) {
          <span class="status-mark" aria-hidden="true">...</span>
          <h1>Signing you out</h1>
          <p>Your session is being securely closed.</p>
        } @else {
          <span class="status-mark" aria-hidden="true">&#10003;</span>
          <h1>You are signed out</h1>
          <p>Your account has been securely signed out.</p>
          <a href="/login">Return to sign in</a>
        }
      </section>
    </main>
  `,
  styles: [`
    :host { display: block; }
    .signout-page { min-height: calc(100vh - 72px); display: grid; place-items: center; padding: 2rem; background: #f4f7f6; }
    .signout-panel { width: min(100%, 28rem); padding: 3rem 2rem; border: 1px solid #d9e5e1; border-top: 5px solid #d6a85e; background: #fff; text-align: center; box-shadow: 0 16px 40px rgba(17, 49, 54, .1); }
    .status-mark { display: grid; place-items: center; width: 3rem; height: 3rem; margin: 0 auto 1.25rem; border-radius: 50%; background: #e2f0e8; color: #247455; font-weight: 800; }
    h1 { margin: 0 0 .6rem; color: #123e46; font-size: 1.6rem; }
    p { margin: 0 0 1.5rem; color: #5b7070; }
    a { color: #166b72; font-weight: 700; }
  `]
})
export class SignoutComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly busy = signal(true);

  constructor() {
    void this.completeSignout();
  }

  private async completeSignout(): Promise<void> {
    await this.auth.logout();
    this.busy.set(false);
    setTimeout(() => void this.router.navigate(['/login']), 900);
  }
}
