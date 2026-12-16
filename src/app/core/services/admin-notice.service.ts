import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AdminNoticeService {
  readonly message = signal('');

  show(message: string): void {
    this.message.set(message);
  }

  clear(): void {
    this.message.set('');
  }
}
