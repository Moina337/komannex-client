import { Injectable, signal } from '@angular/core';

export type AdminAuthState = 'inconnu' | 'anonyme' | 'connecté';

@Injectable({ providedIn: 'root' })
export class AdminAuthStateStore {
  readonly state = signal<AdminAuthState>('inconnu');
  readonly username = signal<string | null>(null);

  authenticate(username: string | null): void {
    this.username.set(username);
    this.state.set('connecté');
  }

  markAnonymous(): void {
    this.state.set('anonyme');
    this.username.set(null);
  }
}
