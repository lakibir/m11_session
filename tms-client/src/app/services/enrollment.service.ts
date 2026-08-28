import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Enrollment } from '../models/enrollment.model';
import { environment } from '../../environments/environment';

export interface EnrollmentRequest {
  studentId: number;
  courseCode: string;
}

export interface EnrollmentCreated {
  enrollmentId: number;
  studentId: number;
  courseCode: string;
}

@Injectable({ providedIn: 'root' })
export class EnrollmentService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl.replace('/v1', '/v2')}/enrollments`;

  getAll(): Observable<Enrollment[]> {
    return this.http.get<Enrollment[]>(this.baseUrl);
  }

  approve(id: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/approve`, {});
  }

  enroll(request: EnrollmentRequest): Observable<EnrollmentCreated> {
    return this.http.post<EnrollmentCreated>(this.baseUrl, request);
  }
}