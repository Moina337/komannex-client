import { Exam, PdfDocument, Step, Subject, Track } from '../models/models';

const bepc: Exam = {
  id: 'bepc',
  name: 'BEPC',
  order: 1,
  description: 'Retrouve les anciens sujets du BEPC.',
  icon: 'book',
};
const bac: Exam = {
  id: 'bac',
  name: 'Baccalauréat',
  order: 2,
  description: 'Accède aux annales du Baccalauréat.',
  icon: 'cap',
};

const seriesA1: Track = { id: 'a1', name: 'Série A1', order: 1 };
const seriesA2: Track = { id: 'a2', name: 'Série A2', order: 2 };
const seriesC: Track = { id: 'c', name: 'Série C', order: 3 };
const seriesD: Track = { id: 'd', name: 'Série D', order: 4 };

const subjects = {
  mathematics: { id: 'mathematiques', name: 'Mathématiques', order: 1, icon: 'calc' },
  french: { id: 'francais', name: 'Français', order: 2, icon: 'pen' },
  physics: { id: 'physique-chimie', name: 'Physique-Chimie', order: 3, icon: 'flask' },
  english: { id: 'anglais', name: 'Anglais', order: 4, icon: 'globe' },
  history: { id: 'histoire-geographie', name: 'Histoire-Géographie', order: 5, icon: 'map' },
  biology: { id: 'svt', name: 'SVT', order: 6, icon: 'leaf' },
} satisfies Record<string, Subject>;

const sample = (
  id: string,
  exam: Exam,
  subject: Subject,
  year: number,
  track?: Track,
  session: PdfDocument['session'] = 'NORMALE',
  addedAt = `${year}-06-01T09:00:00Z`,
): PdfDocument => ({
  id,
  exam,
  ...(track ? { track } : {}),
  subject,
  year,
  session,
  fileUrl: '#',
  downloadUrl: '#',
  addedAt,
});

export const DOCUMENTS: PdfDocument[] = [
  sample('bepc-fr-2024', bepc, subjects.french, 2024),
  sample('bepc-math-2023', bepc, subjects.mathematics, 2023),
  sample('bepc-svt-2022', bepc, subjects.biology, 2022),
  sample('bepc-hg-2021', bepc, subjects.history, 2021),
  sample('bac-a1-fr-2025', bac, subjects.french, 2025, seriesA1, 'NORMALE', '2026-12-10T09:00:00Z'),
  sample('bac-a1-hg-2024', bac, subjects.history, 2024, seriesA1),
  sample('bac-a1-math-2023', bac, subjects.mathematics, 2023, seriesA1),
  sample('bac-a2-fr-2025', bac, subjects.french, 2025, seriesA2),
  sample('bac-a2-hg-2024', bac, subjects.history, 2024, seriesA2),
  sample('bac-c-math-2025', bac, subjects.mathematics, 2025, seriesC),
  sample('bac-c-pc-2024', bac, subjects.physics, 2024, seriesC),
  sample('bac-c-ang-2023', bac, subjects.english, 2023, seriesC),
  sample('bac-d-svt-2025', bac, subjects.biology, 2025, seriesD, 'NORMALE', '2026-12-16T09:30:00Z'),
  sample('bac-d-svt-2025-rattrapage', bac, subjects.biology, 2025, seriesD, 'RATTRAPAGE', '2026-12-16T10:00:00Z'),
  sample('bac-d-pc-2024', bac, subjects.physics, 2024, seriesD),
  { ...sample('bac-d-math-2023', bac, subjects.mathematics, 2023, seriesD), sizeBytes: 1258291 },
];

export const STEPS: Step[] = [
  { title: 'Choisis ton examen.', icon: 'book' },
  { title: 'Recherche la matière et l’année.', icon: 'search' },
  { title: 'Consulte ou télécharge ton sujet PDF.', icon: 'download' },
];
