export type IconName =
  | 'book' | 'cap' | 'calc' | 'pen' | 'flask' | 'globe' | 'map' | 'leaf'
  | 'download' | 'search' | 'menu' | 'close' | 'plus' | 'eye' | 'eyeOff'
  | 'upload' | 'trash' | 'logout' | 'check' | 'lock';

export interface Exam {
  id: string;
  name: string;
  order: number;
  description?: string;
  icon?: IconName;
}

export interface Track {
  id: string;
  name: string;
  order: number;
}

export interface Subject {
  id: string;
  name: string;
  order: number;
  icon?: IconName;
}

export interface PdfDocument {
  id: string;
  exam: Exam;
  track?: Track;
  subject: Subject;
  year: number;
  session: 'NORMALE' | 'RATTRAPAGE';
  fileUrl: string;
  downloadUrl: string;
  addedAt: string;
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
  icon: IconName;
}

export type CatalogState = 'loading' | 'success' | 'error' | 'empty';

