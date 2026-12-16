import { Routes } from '@angular/router';
import { PublicLayoutComponent } from './layouts/public-layout.component';

export const routes: Routes = [
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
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
    ],
  },
];
