import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { PdfDocument } from '../models/models';
import { ExamRepository } from './exam.repository';

@Injectable()
export class ApiExamRepository extends ExamRepository {
  private readonly http = inject(HttpClient);

  getDocuments(): Observable<PdfDocument[]> {
    return this.http.get<PdfDocument[]>(`${API_BASE_URL}/documents`);
  }
}
