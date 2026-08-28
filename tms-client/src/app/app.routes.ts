import { Routes } from '@angular/router';
import { roleGuard } from './guards/role.guard';
import { authGuard } from './guards/auth.guard';
import { guestGuard } from './guards/guest.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent), canActivate: [guestGuard] },
  { path: 'register', loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent), canActivate: [guestGuard] },
  { path: 'signout', loadComponent: () => import('./features/auth/signout.component').then(m => m.SignoutComponent) },
  {
    path: 'dashboard',
    canActivate: [authGuard, roleGuard('Student')],
    loadComponent: () =>
      import(
        './features/student-dashboard/student-dashboard.component'
      ).then((m) => m.StudentDashboardComponent),
  },
  {
    path: 'courses/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/course-detail/course-detail.component').then(
        (m) => m.CourseDetailComponent
      ),
  },
  {
    path: 'enroll',
    canActivate: [authGuard, roleGuard('Student')],
    loadComponent: () =>
      import('./features/enrollment-form/enrollment-form').then(
        (m) => m.EnrollmentFormComponent
      ),
  },
  {
    path: 'enrollment-week',
    canActivate: [authGuard, roleGuard('Student')],
    loadComponent: () =>
      import(
        './features/enrollment-week/enrollment-week.component'
      ).then((m) => m.EnrollmentWeekComponent),
  },
  {
    path: 'enrollments',
    canActivate: [authGuard],
    loadComponent: () =>
      import(
        './features/enrollment-list/enrollment-list.component'
      ).then((m) => m.EnrollmentListComponent),
  },
  {
    path: 'grade-submission',
    canActivate: [authGuard, roleGuard('Instructor')],
    loadComponent: () =>
      import('./features/grade-submission/grade-submission.component').then(
        (m) => m.GradeSubmissionComponent,
      ),
  },
  {
    path: 'instructor',
    canActivate: [authGuard, roleGuard('Instructor')],
    loadComponent: () =>
      import(
        './features/instructor-dashboard/instructor-dashboard'
      ).then((m) => m.InstructorDashboardComponent),
  },
  {
    path: 'admin/courses',
    loadComponent: () =>
      import('./features/instructor-dashboard/instructor-dashboard').then(
        (m) => m.InstructorDashboardComponent
      ),
    canActivate: [authGuard, roleGuard('Admin')],
  },
  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./features/unauthorized/unauthorized.component').then(
        (m) => m.UnauthorizedComponent
      ),
  },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
];

