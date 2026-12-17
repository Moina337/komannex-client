import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { Routes } from '@angular/router';
import { AdminApiService } from './core/admin-api.service';
import { AdminAuthStateStore } from './core/admin-auth-state.service';
import { AdminAuthService } from './core/admin-auth.service';
import { adminGuard } from './core/admin.guard';
import { adminAuthInterceptor } from './core/admin-auth.interceptor';
import { AdminNoticeService } from './core/admin-notice.service';
import { AdminLayoutComponent } from './layout/admin-layout.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    // Keep the public client fetch-based; admin uploads use XHR to report upload progress.
    providers: [
      provideHttpClient(withInterceptors([adminAuthInterceptor])),
      AdminApiService,
      AdminAuthService,
      AdminAuthStateStore,
      AdminNoticeService,
    ],
    children: [
      {
        path: 'login',
        title: 'Connexion',
        loadComponent: () => import('./pages/login-page.component').then((m) => m.LoginPageComponent),
      },
      {
        path: '',
        title: 'Documents',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/documents-page.component').then((m) => m.DocumentsPageComponent),
      },
      {
        path: 'documents/nouveau',
        title: 'Ajouter un sujet',
        canActivate: [adminGuard],
        loadComponent: () => import('./pages/new-document-page.component').then((m) => m.NewDocumentPageComponent),
      },
    ],
  },
];
