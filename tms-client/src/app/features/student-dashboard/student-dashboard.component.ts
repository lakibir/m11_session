import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { CourseCardComponent } from '../../ui/course-card/course-card';
import { Course } from '../../models/course.model';
import { CourseService } from '../../services/course.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-student-dashboard',
  imports: [CourseCardComponent, RouterLink],
  templateUrl: './student-dashboard.component.html',
  styleUrl: './student-dashboard.component.scss',
})
export class StudentDashboardComponent {
  private api = inject(CourseService);
  private auth = inject(AuthService);
  private router = inject(Router);

  studentName = computed(() => this.auth.currentUser()?.displayName ?? 'Student');
  availableCourses = computed(() => this.coursesResource.value() ?? []);
  openCourseCount = computed(() => this.availableCourses().filter((course) => course.enrollmentCount < course.maxCapacity).length);

  // Exercise 2 & 3: Selection and Catalog Signals[cite: 1]
  selectedCourse = signal<Course | null>(null);
  coursesResource = rxResource({
    stream: () => this.api.getAll(),
  });

  handleEnroll(course: Course) {
    this.selectedCourse.set(course);
    void this.router.navigate(['/enroll'], { queryParams: { courseCode: course.code } });
  }
}