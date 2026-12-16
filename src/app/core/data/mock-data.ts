import { Exam, PdfDocument, Step, Subject, Track } from '../models/models';

const bepc: Exam = {
  id: 'bepc',
  name: 'BEPC',
  description: 'Retrouve les anciens sujets du BEPC.',
  icon: 'book',
};
const bac: Exam = {
  id: 'bac',
  name: 'Baccalauréat',
  description: 'Accède aux annales du Baccalauréat.',
  icon: 'cap',
};

const seriesA: Track = { id: 'a', name: 'Série A' };
const seriesC: Track = { id: 'c', name: 'Série C' };
const seriesD: Track = { id: 'd', name: 'Série D' };

const subjects = {
  mathematics: { id: 'mathematiques', name: 'Mathématiques', icon: 'calc' },
  french: { id: 'francais', name: 'Français', icon: 'pen' },
  physics: { id: 'physique-chimie', name: 'Physique-Chimie', icon: 'flask' },
  english: { id: 'anglais', name: 'Anglais', icon: 'globe' },
  history: { id: 'histoire-geographie', name: 'Histoire-Géographie', icon: 'map' },
  biology: { id: 'svt', name: 'SVT', icon: 'leaf' },
} satisfies Record<string, Subject>;

const sample = (
  id: string,
  exam: Exam,
  subject: Subject,
  year: number,
  track?: Track,
): PdfDocument => ({
  id,
  exam,
  ...(track ? { track } : {}),
  subject,
  year,
  fileUrl: '#',
  isSample: true,
});

export const DOCUMENTS: PdfDocument[] = [
  sample('bepc-fr-2024', bepc, subjects.french, 2024),
  sample('bepc-math-2023', bepc, subjects.mathematics, 2023),
  sample('bepc-svt-2022', bepc, subjects.biology, 2022),
  sample('bepc-hg-2021', bepc, subjects.history, 2021),
  sample('bac-a-fr-2025', bac, subjects.french, 2025, seriesA),
  sample('bac-a-hg-2024', bac, subjects.history, 2024, seriesA),
  sample('bac-a-math-2023', bac, subjects.mathematics, 2023, seriesA),
  sample('bac-c-math-2025', bac, subjects.mathematics, 2025, seriesC),
  sample('bac-c-pc-2024', bac, subjects.physics, 2024, seriesC),
  sample('bac-c-ang-2023', bac, subjects.english, 2023, seriesC),
  sample('bac-d-svt-2025', bac, subjects.biology, 2025, seriesD),
  sample('bac-d-pc-2024', bac, subjects.physics, 2024, seriesD),
  { ...sample('bac-d-math-2023', bac, subjects.mathematics, 2023, seriesD), sizeBytes: 1258291 },
];

export const STEPS: Step[] = [
  { title: 'Choisis ton examen.', icon: 'book' },
  { title: 'Recherche la matière et l’année.', icon: 'search' },
  { title: 'Consulte ou télécharge ton sujet PDF.', icon: 'download' },
];
