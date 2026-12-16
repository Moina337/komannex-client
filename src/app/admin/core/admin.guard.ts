import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminAuthService } from './admin-auth.service';

export const adminGuard: CanActivateFn = (_route, state) => {
  if (environment.useMockData) return true;

  const auth = inject(AdminAuthService);
  const router = inject(Router);
  const loginUrl = () => router.createUrlTree(['/admin/login'], {
    queryParams: { returnUrl: state.url },
  });

  if (auth.state() === 'connecté') return true;
  if (auth.state() === 'anonyme') return loginUrl();
  return auth.checkSession().pipe(map((authenticated) => authenticated || loginUrl()));
};
