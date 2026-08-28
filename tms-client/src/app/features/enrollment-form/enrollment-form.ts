import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { finalize } from 'rxjs';
import { CourseService } from '../../services/course.service';
import { EnrollmentService } from '../../services/enrollment.service';
import { Course } from '../../models/course.model';

@Component({
  selector: 'app-enrollment-form',
  imports: [ReactiveFormsModule],
  templateUrl: './enrollment-form.html',
  styleUrl: './enrollment-form.scss',
})
export class EnrollmentFormComponent {
  private fb = inject(FormBuilder);
  private coursesApi = inject(CourseService);
  private enrollmentApi = inject(EnrollmentService);
  private route = inject(ActivatedRoute);

  readonly courses = signal<Course[]>([]);
  readonly isLoadingCourses = signal(true);
  readonly isSubmitting = signal(false);
  readonly result = signal<{ type: 'success' | 'error'; message: string } | null>(null);

  form = this.fb.nonNullable.group({
    studentId: [
      '',
      [Validators.required, Validators.pattern('^[0-9]+$'), Validators.min(1)],
    ],
    courseCode: ['', Validators.required],
    term: ['Fall 2026', Validators.required],
    notes: [''],
  });

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const courseCode = params.get('courseCode');
      if (courseCode) this.form.controls.courseCode.setValue(courseCode);
    });
    this.coursesApi.getAll().pipe(finalize(() => this.isLoadingCourses.set(false))).subscribe({
      next: (courses) => this.courses.set(courses),
      error: () => this.result.set({ type: 'error', message: 'Courses could not be loaded. Please refresh and try again.' }),
    });
  }

  submit(): void {
    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.result.set(null);
    const { studentId, courseCode } = this.form.getRawValue();
    this.enrollmentApi.enroll({ studentId: Number(studentId), courseCode }).subscribe({
      next: (response) => {
        this.result.set({ type: 'success', message: `Enrollment submitted successfully. Reference #${response.enrollmentId}.` });
        this.form.reset({ studentId: '', courseCode: '', term: 'Fall 2026', notes: '' });
      },
      error: (error: unknown) => {
        const message = error instanceof HttpErrorResponse
          ? error.error?.detail ?? 'Enrollment could not be submitted.'
          : 'Enrollment could not be submitted.';
        this.result.set({ type: 'error', message });
      },
      complete: () => this.isSubmitting.set(false),
    });
  }
}