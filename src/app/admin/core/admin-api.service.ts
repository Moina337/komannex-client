import { HttpClient, HttpEvent, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../core/config/api.config';
import {
  AdminDocument,
  AdminReferenceData,
  SessionKind,
} from './admin.models';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/admin`;

  getReference(): Observable<AdminReferenceData> {
    return this.http.get<AdminReferenceData>(`${this.base}/reference`);
  }

  getDocuments(): Observable<AdminDocument[]> {
    return this.http.get<AdminDocument[]>(`${this.base}/documents`);
  }

  createDocument(exam: string, track: string | undefined, subject: string, year: number, session: SessionKind, file: File): Observable<HttpEvent<AdminDocument>> {
    let params = new HttpParams()
      .set('exam', exam)
      .set('subject', subject)
      .set('year', year)
      .set('session', session);
    if (track) params = params.set('track', track);
    return this.http.post<AdminDocument>(`${this.base}/documents`, this.fileBody(file), {
      params,
      observe: 'events',
      reportProgress: true,
    });
  }

  replaceFile(id: string, file: File): Observable<HttpEvent<AdminDocument>> {
    return this.http.put<AdminDocument>(`${this.base}/documents/${encodeURIComponent(id)}/file`, this.fileBody(file), {
      observe: 'events',
      reportProgress: true,
    });
  }

  publish(id: string): Observable<AdminDocument> {
    return this.http.post<AdminDocument>(`${this.documentUrl(id)}/publish`, null);
  }

  unpublish(id: string): Observable<AdminDocument> {
    return this.http.post<AdminDocument>(`${this.documentUrl(id)}/unpublish`, null);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(this.documentUrl(id));
  }

  private documentUrl(id: string): string {
    return `${this.base}/documents/${encodeURIComponent(id)}`;
  }

  private fileBody(file: File): FormData {
    const body = new FormData();
    body.append('file', file, file.name);
    return body;
  }
}
