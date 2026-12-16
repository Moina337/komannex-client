import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, retry, timeout } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Exam, IconName, PdfDocument, Subject, Track } from '../models/models';
import { ExamRepository } from './exam.repository';

interface RawExam {
  id?: unknown;
  name?: unknown;
  description?: unknown;
  icon?: unknown;
  order?: unknown;
}

interface RawTrack {
  id?: unknown;
  name?: unknown;
  order?: unknown;
}

interface RawSubject {
  id?: unknown;
  name?: unknown;
  icon?: unknown;
  order?: unknown;
}

export interface RawDocument {
  id?: unknown;
  exam?: RawExam | null;
  track?: RawTrack | null;
  subject?: RawSubject | null;
  year?: unknown;
  session?: unknown;
  fileUrl?: unknown;
  downloadUrl?: unknown;
  sizeBytes?: unknown;
  addedAt?: unknown;
}

const SUPPORTED_ICONS = new Set<string>([
  'book', 'cap', 'calc', 'pen', 'flask', 'globe', 'map', 'leaf',
  'download', 'search', 'menu', 'close',
]);

function isIconName(value: string): value is IconName {
  return SUPPORTED_ICONS.has(value);
}

function normalizeIcon(value: unknown): IconName {
  return typeof value === 'string' && isIconName(value) ? value : 'book';
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function getOrder(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function warnInvalidDocument(raw: RawDocument, reason: string): null {
  const identifier = isNonEmptyString(raw.id) ? raw.id : 'sans identifiant';
  console.warn(`Document ignoré (${identifier}) : ${reason}.`);
  return null;
}

export function normalizeRawDocument(raw: RawDocument): PdfDocument | null {
  if (!raw || typeof raw !== 'object') {
    console.warn('Document ignoré : format invalide.');
    return null;
  }
  const examRaw = raw.exam;
  const subjectRaw = raw.subject;
  if (!isNonEmptyString(raw.id)) return warnInvalidDocument(raw, 'id manquant');
  if (!examRaw || !isNonEmptyString(examRaw.id)) return warnInvalidDocument(raw, 'exam.id manquant');
  if (!subjectRaw || !isNonEmptyString(subjectRaw.id)) return warnInvalidDocument(raw, 'subject.id manquant');
  if (typeof raw.year !== 'number' || !Number.isInteger(raw.year) || raw.year < 1) {
    return warnInvalidDocument(raw, 'année invalide');
  }
  if (!isNonEmptyString(raw.fileUrl)) return warnInvalidDocument(raw, 'fileUrl manquant');

  if (raw.session !== 'NORMALE' && raw.session !== 'RATTRAPAGE') {
    return warnInvalidDocument(raw, 'session invalide');
  }
  if (!isNonEmptyString(raw.addedAt) || !Number.isFinite(Date.parse(raw.addedAt))) {
    return warnInvalidDocument(raw, 'addedAt invalide');
  }
  if (raw.track !== undefined && raw.track !== null && !isNonEmptyString(raw.track.id)) {
    return warnInvalidDocument(raw, 'track.id invalide');
  }

  const exam: Exam = {
    id: examRaw.id,
    name: isNonEmptyString(examRaw.name) ? examRaw.name : examRaw.id,
    order: getOrder(examRaw.order),
    ...(typeof examRaw.description === 'string' ? { description: examRaw.description } : {}),
    icon: normalizeIcon(examRaw.icon),
  };
  const subject: Subject = {
    id: subjectRaw.id,
    name: isNonEmptyString(subjectRaw.name) ? subjectRaw.name : subjectRaw.id,
    order: getOrder(subjectRaw.order),
    icon: normalizeIcon(subjectRaw.icon),
  };
  const track: Track | undefined = raw.track && isNonEmptyString(raw.track.id)
    ? {
      id: raw.track.id,
      name: isNonEmptyString(raw.track.name) ? raw.track.name : raw.track.id,
      order: getOrder(raw.track.order),
    }
    : undefined;

  return {
    id: raw.id,
    exam,
    ...(track ? { track } : {}),
    subject,
    year: raw.year,
    session: raw.session,
    fileUrl: raw.fileUrl,
    downloadUrl: isNonEmptyString(raw.downloadUrl) ? raw.downloadUrl : raw.fileUrl,
    addedAt: raw.addedAt,
    ...(typeof raw.sizeBytes === 'number' && Number.isFinite(raw.sizeBytes) && raw.sizeBytes >= 0
      ? { sizeBytes: raw.sizeBytes }
      : {}),
  };
}

@Injectable()
export class ApiExamRepository extends ExamRepository {
  private readonly http = inject(HttpClient);

  getDocuments(): Observable<PdfDocument[]> {
    return this.http.get<RawDocument[]>(`${API_BASE_URL}/documents`).pipe(
      timeout({ first: 10_000 }),
      retry({ count: 1, delay: 1_000 }),
      map((documents) => documents
        .map(normalizeRawDocument)
        .filter((document): document is PdfDocument => document !== null)),
    );
  }
}
