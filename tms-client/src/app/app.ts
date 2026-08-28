import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly currentUser = this.auth.currentUser;
  readonly isAuthenticated = computed(() => this.currentUser() !== null);
  readonly isStudent = computed(() => this.auth.hasRole('Student') && !this.auth.hasRole('Instructor') && !this.auth.hasRole('Admin'));
  readonly isInstructor = computed(() => this.auth.hasRole('Instructor'));
  readonly isAdmin = computed(() => this.auth.hasRole('Admin'));

  async signOut(): Promise<void> {
    await this.router.navigate(['/signout']);
  }
}
