import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { GradePayload, GradeService } from '../../services/grade.service';
import { EnrollmentStore } from '../../store/enrollment.store';

@Component({
  selector: 'app-grade-submission',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './grade-submission.component.html',
  styleUrl: './grade-submission.component.scss',
})
export class GradeSubmissionComponent {
  private readonly api = inject(GradeService);
  private readonly fb = inject(FormBuilder);
  readonly store = inject(EnrollmentStore);

  readonly gradeForm = this.fb.nonNullable.group({
    enrollmentId: ['', Validators.required],
    score: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
  });
  readonly approvedEnrollments = computed(() =>
    this.store.entities().filter((enrollment) => enrollment.status === 'Approved'),
  );
  readonly selectedEnrollment = computed(() => {
    const id = this.gradeForm.controls.enrollmentId.value;
    return this.approvedEnrollments().find((enrollment) => enrollment.id === id) ?? null;
  });
  readonly isSubmitting = signal(false);
  readonly submissionStatus = signal<{ type: 'success' | 'error'; message: string } | null>(null);

  constructor() {
    this.store.loadEnrollments();
  }

  onEnrollmentChange(): void {
    this.submissionStatus.set(null);
  }

  onSubmit(): void {
    const enrollment = this.selectedEnrollment();
    if (this.gradeForm.invalid || !enrollment || this.isSubmitting()) {
      this.gradeForm.markAllAsTouched();
      return;
    }

    const payload: GradePayload = {
      studentId: enrollment.studentId,
      courseId: enrollment.courseId,
      score: this.gradeForm.controls.score.value,
    };

    this.isSubmitting.set(true);
    this.submissionStatus.set(null);
    this.api.postGrade(payload).pipe(
      takeUntilDestroyed(),
      finalize(() => this.isSubmitting.set(false)),
    ).subscribe({
      next: (result) => {
        this.submissionStatus.set({ type: 'success', message: `Grade recorded successfully. Reference: ${result.id.slice(0, 8)}` });
        this.gradeForm.reset({ enrollmentId: '', score: 0 });
      },
      error: (error: unknown) => {
        const message = error instanceof HttpErrorResponse
          ? error.error?.detail ?? 'The API could not save this grade.'
          : 'The API could not save this grade.';
        this.submissionStatus.set({ type: 'error', message });
      },
    });
  }
}
