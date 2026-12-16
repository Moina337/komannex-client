export type IconName = string;

export interface Exam {
  id: string;
  name: string;
  description?: string;
  icon?: string;
}

export interface Track {
  id: string;
  name: string;
}

export interface Subject {
  id: string;
  name: string;
  icon?: string;
}

export interface PdfDocument {
  id: string;
  exam: Exam;
  track?: Track;
  subject: Subject;
  year: number;
  fileUrl: string;
  sizeBytes?: number;
  isSample?: boolean;
}

export interface SubjectEntry {
  exam: Exam;
  track?: Track;
  subject: Subject;
}

export interface Step {
  title: string;
  icon: string;
}

export type CatalogState = 'loading' | 'success' | 'error' | 'empty';

