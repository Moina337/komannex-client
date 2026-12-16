import { Observable } from 'rxjs';
import { PdfDocument } from '../models/models';

export abstract class ExamRepository {
  abstract getDocuments(): Observable<PdfDocument[]>;
}
