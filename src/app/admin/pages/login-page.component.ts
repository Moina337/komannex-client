import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminAuthService } from '../core/admin-auth.service';
import { LoginRequest, ProblemDetail } from '../core/admin.models';
import { environment } from '../../../environments/environment';
import { ButtonDirective } from '../../shared/ui/button/button.directive';
import { AdminIconComponent } from '../shared/admin-icon.component';

@Component({
  selector: 'kx-login-page',
  imports: [ButtonDirective, AdminIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent implements OnInit {
  protected readonly auth = inject(AdminAuthService);
  protected readonly username = signal('');
  protected readonly password = signal('');
  protected readonly visiblePassword = signal(false);
  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly isDemo = environment.useMockData;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  ngOnInit(): void {
    if (this.isDemo) return;
    if (this.route.snapshot.queryParamMap.get('message') === 'expired') {
      this.errorMessage.set('Session expirée');
    }
    if (this.auth.state() === 'connecté') {
      this.navigateToReturnUrl();
    } else if (this.auth.state() === 'inconnu') {
      this.auth.checkSession().subscribe((authenticated) => {
        if (authenticated) this.navigateToReturnUrl();
      });
    }
  }

  protected onTextInput(event: Event, field: 'username' | 'password'): void {
    const value = (event.target as HTMLInputElement).value;
    if (field === 'username') this.username.set(value);
    else this.password.set(value);
    this.errorMessage.set('');
  }

  protected submit(event: Event): void {
    event.preventDefault();
    if (this.submitting() || !this.username().trim() || !this.password()) return;

    const credentials: LoginRequest = {
      username: this.username().trim(),
      password: this.password(),
    };
    this.submitting.set(true);
    this.errorMessage.set('');
    this.auth.login(credentials).subscribe({
      next: () => {
        this.password.set('');
        this.submitting.set(false);
        this.navigateToReturnUrl();
      },
      error: (error: unknown) => {
        this.submitting.set(false);
        this.password.set('');
        this.errorMessage.set(this.loginError(error));
      },
    });
  }

  private navigateToReturnUrl(): void {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const safeReturnUrl = returnUrl && (returnUrl === '/admin' || returnUrl.startsWith('/admin/'))
      ? returnUrl
      : '/admin';
    void this.router.navigateByUrl(safeReturnUrl);
  }

  private loginError(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) return 'Impossible de joindre le serveur';
    if (error.status === 401) return 'Identifiants invalides';
    if (error.status === 429) {
      const retryAfter = error.headers.get('Retry-After');
      const numericRetry = retryAfter?.trim() ? Number(retryAfter) : Number.NaN;
      const retryDate = retryAfter ? Date.parse(retryAfter) : Number.NaN;
      const seconds = Number.isFinite(numericRetry)
        ? Math.max(0, numericRetry)
        : Number.isFinite(retryDate) ? Math.max(0, (retryDate - Date.now()) / 1000) : 60;
      const minutes = Math.max(1, Math.ceil(seconds / 60));
      return `Trop de tentatives : réessaie dans ${minutes} minute${minutes === 1 ? '' : 's'}`;
    }
    if (error.status === 0) return 'Impossible de joindre le serveur';
    const problem = error.error as ProblemDetail | null;
    return problem?.detail || problem?.title || 'Impossible de se connecter';
  }
}
