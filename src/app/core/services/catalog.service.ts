import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, defer, defaultIfEmpty, of, take } from 'rxjs';
import { PdfDocument, Subject, SubjectEntry, Track } from '../models/models';
import { ExamRepository } from '../repositories/exam.repository';

function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function compareByOrderAndName<T extends { order: number; name: string }>(left: T, right: T): number {
  return left.order - right.order || left.name.localeCompare(right.name);
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly repository = inject(ExamRepository);
  private readonly document = inject(DOCUMENT);
  private readonly documentState = signal<PdfDocument[]>([]);
  private readonly recentState = signal<{ examId: string; trackId?: string } | null>(null);
  private requestId = 0;
  readonly documents = this.documentState.asReadonly();
  readonly state = signal<'loading' | 'success' | 'error' | 'empty'>('loading');
  readonly errorMessage = signal<string | null>(null);

  readonly exams = computed(() => uniqueById(this.documents().map((document) => document.exam))
    .sort(compareByOrderAndName));
  readonly subjects = computed(() => uniqueById(this.documents().map((document) => document.subject))
    .sort(compareByOrderAndName));
  readonly latestDocuments = computed(() => [...this.documents()]
    .sort((left, right) => {
      const leftAdded = Date.parse(left.addedAt);
      const rightAdded = Date.parse(right.addedAt);
      const addedAtDifference = (Number.isFinite(rightAdded) ? rightAdded : Number.NEGATIVE_INFINITY)
        - (Number.isFinite(leftAdded) ? leftAdded : Number.NEGATIVE_INFINITY);
      return addedAtDifference
        || right.year - left.year
        || left.exam.order - right.exam.order
        || left.id.localeCompare(right.id);
    })
    .slice(0, 4));
  readonly subjectEntries = computed(() => {
    const seen = new Set<string>();
    return this.documents().flatMap((document): SubjectEntry[] => {
      const key = `${document.exam.id}\u0000${document.track?.id ?? ''}\u0000${document.subject.id}`;
      if (seen.has(key)) return [];
      seen.add(key);
      return [{ exam: document.exam, track: document.track, subject: document.subject }];
    }).sort((left, right) =>
      compareByOrderAndName(left.exam, right.exam)
      || compareByOrderAndName(left.track ?? { id: '', name: '', order: 0 }, right.track ?? { id: '', name: '', order: 0 })
      || compareByOrderAndName(left.subject, right.subject));
  });
  readonly recentChoice = computed(() => {
    const saved = this.recentState();
    const exam = this.exams().find((item) => item.id === saved?.examId);
    if (!saved || !exam) return null;
    const track = saved.trackId
      ? this.tracksForExam(exam.id).find((item) => item.id === saved.trackId)
      : undefined;
    return {
      label: track ? `${exam.name} ${track.name}` : exam.name,
      route: track ? ['/', exam.id, track.id] : ['/', exam.id],
    };
  });

  constructor() {
    this.recentState.set(this.readRecentChoice());
    this.retry();
  }

  rememberChoice(examId: string, trackId?: string): void {
    const choice = { examId, ...(trackId ? { trackId } : {}) };
    this.recentState.set(choice);
    try {
      this.document.defaultView?.localStorage.setItem('komannex:last-choice', JSON.stringify(choice));
    } catch {
      // The in-memory choice remains available for this session.
    }
  }

  retry(): void {
    const requestId = ++this.requestId;
    this.state.set('loading');
    this.errorMessage.set(null);
    defer(() => this.repository.getDocuments()).pipe(
      take(1),
      defaultIfEmpty([]),
      catchError((error: unknown) => {
        if (requestId === this.requestId) {
          this.errorMessage.set(error instanceof Error ? error.message : 'Le catalogue est momentanément indisponible.');
          this.state.set('error');
        }
        return of(null);
      }),
    ).subscribe((documents) => {
      if (documents === null || requestId !== this.requestId) return;
      this.documentState.set(documents);
      this.state.set(documents.length ? 'success' : 'empty');
    });
  }

  tracksForExam(examId: string): Track[] {
    return uniqueById(this.documents()
      .filter((document): document is PdfDocument & { track: Track } =>
        document.exam.id === examId && document.track !== undefined)
      .map((document) => document.track))
      .sort(compareByOrderAndName);
  }

  subjectsForExam(examId: string, trackId?: string): Subject[] {
    return uniqueById(this.documents()
      .filter((document) => document.exam.id === examId && document.track?.id === trackId)
      .map((document) => document.subject))
      .sort(compareByOrderAndName);
  }

  yearsForSubject(examId: string, subjectId: string, trackId?: string): number[] {
    return this.documentsFor(examId, trackId, subjectId)
      .map((document) => document.year)
      .filter((year, index, years) => years.indexOf(year) === index)
      .sort((a, b) => b - a);
  }

  documentsFor(examId?: string, trackId?: string, subjectId?: string): PdfDocument[] {
    return this.documents().filter((document) =>
      (!examId || document.exam.id === examId)
      && (trackId === undefined ? document.track === undefined : document.track?.id === trackId)
      && (!subjectId || document.subject.id === subjectId));
  }

  private readRecentChoice(): { examId: string; trackId?: string } | null {
    try {
      const saved = this.document.defaultView?.localStorage.getItem('komannex:last-choice');
      if (!saved) return null;
      const parsed: unknown = JSON.parse(saved);
      if (typeof parsed !== 'object' || parsed === null || !('examId' in parsed)
        || typeof parsed.examId !== 'string') return null;
      return {
        examId: parsed.examId,
        ...('trackId' in parsed && typeof parsed.trackId === 'string' ? { trackId: parsed.trackId } : {}),
      };
    } catch {
      return null;
    }
  }
}
