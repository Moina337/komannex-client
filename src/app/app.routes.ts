import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'KOMANNEX — Annales et sujets d’examens aux Comores',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'recherche',
    loadComponent: () => import('./features/search/search-results.component').then((m) => m.SearchResultsComponent),
  },
  {
    path: ':examId',
    loadComponent: () => import('./features/catalog/catalog-page.component').then((m) => m.CatalogPageComponent),
  },
  {
    path: ':examId/:trackOrSubjectId',
    loadComponent: () => import('./features/catalog/catalog-page.component').then((m) => m.CatalogPageComponent),
  },
  {
    path: ':examId/:trackId/:subjectId',
    loadComponent: () => import('./features/catalog/catalog-page.component').then((m) => m.CatalogPageComponent),
  },
  {
    path: '**',
    title: 'Introuvable — KOMANNEX',
    loadComponent: () => import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];
