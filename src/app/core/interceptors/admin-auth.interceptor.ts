import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AdminAuthStateStore } from '../services/admin-auth-state.service';
import { AdminNoticeService } from '../services/admin-notice.service';

export const adminAuthInterceptor: HttpInterceptorFn = (request, next) => {
  const path = request.url.split('?')[0];
  if (!path.includes('/api/admin/')) return next(request);

  const isLoginOrSessionCheck = /\/api\/admin\/auth\/(login|me)$/.test(path);
  const auth = inject(AdminAuthStateStore);
  const router = inject(Router);
  const notice = inject(AdminNoticeService);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && !isLoginOrSessionCheck) {
        auth.markAnonymous();
        void router.navigate(['/admin/login'], { queryParams: { message: 'expired' } });
      } else if (error instanceof HttpErrorResponse && error.status === 403) {
        notice.show('Protection de sécurité expirée, recharge la page');
      }
      return throwError(() => error);
    }),
  );
};
