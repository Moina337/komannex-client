export type SessionKind = 'NORMALE' | 'RATTRAPAGE';

export interface AdminExamRef {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  order: number;
}

export interface AdminTrackRef {
  id: string;
  name: string;
  order: number;
}

export interface AdminSubjectRef {
  id: string;
  name: string;
  icon?: string;
  order: number;
}

export interface AdminDocument {
  id: string;
  exam: AdminExamRef;
  track?: AdminTrackRef;
  subject: AdminSubjectRef;
  year: number;
  session: SessionKind;
  published: boolean;
  sizeBytes?: number;
  createdAt: string;
  updatedAt: string;
  fileUrl?: string;
  previewPath: string;
}

export interface AdminTrackReference {
  slug: string;
  name: string;
  order: number;
}

export interface AdminExamReference {
  slug: string;
  name: string;
  usesTracks: boolean;
  order: number;
  tracks: AdminTrackReference[];
}

export interface AdminSubjectReference {
  slug: string;
  name: string;
  order: number;
}

export interface AdminReferenceData {
  exams: AdminExamReference[];
  subjects: AdminSubjectReference[];
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface ProblemDetail {
  title?: string;
  detail?: string;
  status?: number;
}
