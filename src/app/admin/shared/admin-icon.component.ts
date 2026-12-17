import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ADMIN_ICONS } from './admin-icons';

@Component({
  selector: 'kx-admin-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [innerHTML]="paths()"></svg>`,
  styles: `:host { display: inline-flex; width: 1em; height: 1em; } svg { width: 100%; height: 100%; }`,
})
export class AdminIconComponent {
  readonly name = input<string | undefined>('book');
  private readonly sanitizer = inject(DomSanitizer);
  protected readonly paths = computed(() => this.sanitizer.bypassSecurityTrustHtml(
    ADMIN_ICONS[this.name() ?? 'book'] ?? ADMIN_ICONS.book,
  ));
}
