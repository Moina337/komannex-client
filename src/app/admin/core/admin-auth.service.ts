import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { API_BASE_URL } from '../../core/config/api.config';
import { AdminAuthStateStore, AdminAuthState } from '../../core/services/admin-auth-state.service';
import { AdminNoticeService } from '../../core/services/admin-notice.service';
import { LoginRequest } from './admin.models';

function usernameFrom(value: unknown): string | null {
  if (typeof value !== 'object' || value === null || !('username' in value)) return null;
  const username = value.username;
  return typeof username === 'string' && username.trim() ? username : null;
}

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private readonly http = inject(HttpClient);
  private readonly authState = inject(AdminAuthStateStore);
  readonly state = this.authState.state;
  readonly username = this.authState.username;
  private sessionCheck$: Observable<boolean> | null = null;

  checkSession(): Observable<boolean> {
    if (this.state() === 'connecté') return of(true);
    if (this.state() === 'anonyme') return of(false);
    if (this.sessionCheck$) return this.sessionCheck$;

    this.sessionCheck$ = this.http.get<unknown>(`${API_BASE_URL}/admin/auth/me`).pipe(
      tap((response) => {
        this.authState.authenticate(usernameFrom(response));
      }),
      map(() => true),
      catchError((error: unknown) => {
        this.authState.markAnonymous();
        if (error instanceof HttpErrorResponse && error.status === 401) return of(false);
        return of(false);
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    return this.sessionCheck$;
  }

  login(credentials: LoginRequest): Observable<unknown> {
    return this.http.post<unknown>(`${API_BASE_URL}/admin/auth/login`, credentials).pipe(
      tap((response) => {
        this.authState.authenticate(usernameFrom(response));
      }),
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${API_BASE_URL}/admin/auth/logout`, null).pipe(
      map(() => undefined),
      finalize(() => {
        this.authState.markAnonymous();
        this.sessionCheck$ = null;
      }),
    );
  }

  markAnonymous(): void {
    this.authState.markAnonymous();
    this.sessionCheck$ = null;
  }

  isAuthenticated(): boolean {
    return this.state() === 'connecté';
  }

}
