import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { DOCUMENTS } from '../data/mock-data';
import { PdfDocument } from '../models/models';
import { ExamRepository } from './exam.repository';

@Injectable()
export class MockExamRepository extends ExamRepository {
  getDocuments(): Observable<PdfDocument[]> {
    return of(DOCUMENTS);
  }
}
