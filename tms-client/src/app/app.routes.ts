import { Routes } from '@angular/router';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import(
        './features/student-dashboard/student-dashboard.component'
      ).then((m) => m.StudentDashboardComponent),
  },
  {
    path: 'courses/:id',
    loadComponent: () =>
      import('./features/course-detail/course-detail.component').then(
        (m) => m.CourseDetailComponent
      ),
  },
  {
    path: 'enroll',
    loadComponent: () =>
      import('./features/enrollment-form/enrollment-form').then(
        (m) => m.EnrollmentFormComponent
      ),
  },
  {
    path: 'enrollment-week',
    loadComponent: () =>
      import(
        './features/enrollment-week/enrollment-week.component'
      ).then((m) => m.EnrollmentWeekComponent),
  },
  {
    path: 'enrollments',
    loadComponent: () =>
      import(
        './features/enrollment-list/enrollment-list.component'
      ).then((m) => m.EnrollmentListComponent),
  },
  {
    path: 'grade-submission',
    loadComponent: () =>
      import('./features/grade-submission/grade-submission.component').then(
        (m) => m.GradeSubmissionComponent,
      ),
  },
  {
    path: 'instructor',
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
    canActivate: [roleGuard('Admin')],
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

