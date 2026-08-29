import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CourseStore } from '../../../store/course.store';

@Component({
  selector: 'app-admin-courses',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="admin-shell">
      <header class="admin-header">
        <div>
          <p class="eyebrow">Administration</p>
          <h1>Course management</h1>
        </div>
        <a class="action-link" routerLink="/instructor">Back to instructor view</a>
      </header>

      <div class="admin-grid">
        <article class="summary-card">
          <span class="label">Total courses</span>
          <strong>{{ store.entities().length }}</strong>
        </article>
        <article class="summary-card available">
          <span class="label">Available seats</span>
          <strong>{{ store.availableCourses().length }}</strong>
        </article>
        <article class="summary-card full">
          <span class="label">At capacity</span>
          <strong>{{ store.atCapacityCourses().length }}</strong>
        </article>
      </div>

      @if (store.error()) {
        <div class="notice error" role="alert">{{ store.error() }}</div>
      }

      @if (store.isLoading()) {
        <div class="loading-state" role="status">Loading courses...</div>
      } @else {
        <div class="course-list">
          @for (course of store.entities(); track course.id) {
            <article class="course-card">
              <div class="course-main">
                <span class="course-code">{{ course.code }}</span>
                <h2>{{ course.title }}</h2>
              </div>
              <div class="meta-row">
                <span>Capacity: {{ course.enrollmentCount }} / {{ course.maxCapacity }}</span>
                <span [class.full-status]="course.enrollmentCount >= course.maxCapacity">
                  {{ course.enrollmentCount >= course.maxCapacity ? 'Full' : 'Open' }}
                </span>
              </div>
              <div class="actions">
                <button type="button" class="danger-button" (click)="deleteCourse(course.id)">
                  Remove course
                </button>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: [
    `
      :host { display: block; padding: 2rem; }
      .admin-shell { max-width: 1100px; margin: 0 auto; }
      .admin-header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 2rem; }
      .eyebrow { text-transform: uppercase; letter-spacing: 0.12em; font-size: 0.72rem; color: #7c3aed; font-weight: 700; margin: 0 0 0.5rem; }
      h1 { margin: 0; font-size: clamp(2rem, 3vw, 2.8rem); }
      .action-link { color: #111827; text-decoration: none; font-weight: 600; }
      .admin-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
      .summary-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 16px; padding: 1rem 1.25rem; }
      .summary-card .label { display: block; color: #6b7280; font-size: 0.8rem; margin-bottom: 0.5rem; }
      .summary-card strong { font-size: 2rem; }
      .summary-card.available strong { color: #047857; }
      .summary-card.full strong { color: #b91c1c; }
      .notice { padding: 0.9rem 1rem; border-radius: 12px; margin: 0 0 1rem; }
      .notice.error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
      .loading-state { padding: 1rem; background: #f3f4f6; border-radius: 12px; }
      .course-list { display: grid; gap: 1rem; }
      .course-card { background: white; border: 1px solid #e5e7eb; border-radius: 18px; padding: 1.25rem; box-shadow: 0 8px 20px rgba(15, 23, 42, 0.04); }
      .course-main h2 { margin: 0.5rem 0 0; font-size: 1.3rem; }
      .course-code { display: inline-flex; padding: 0.35rem 0.6rem; border-radius: 999px; background: #ede9fe; color: #5b21b6; font-size: 0.78rem; font-weight: 700; }
      .meta-row { display: flex; justify-content: space-between; gap: 1rem; align-items: center; margin-top: 1rem; color: #374151; }
      .full-status { font-weight: 700; color: #b91c1c; }
      .actions { display: flex; justify-content: flex-end; margin-top: 1rem; }
      .danger-button { border: none; background: #ef4444; color: white; padding: 0.7rem 1rem; border-radius: 10px; cursor: pointer; font-weight: 700; }
    `,
  ],
})
export class AdminCoursesComponent {
  readonly store = inject(CourseStore);

  constructor() {
    this.store.loadCourses();
  }

  deleteCourse(id: number): void {
    this.store.deleteCourse(id);
  }
}
