import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ICONS } from './icons';
import { IconName } from '../../../core/models/models';

@Component({
  selector: 'kx-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" [innerHTML]="paths()"></svg>`,
  styles: `:host { display: inline-flex; width: 1em; height: 1em; } svg { width: 100%; height: 100%; }`,
})
export class IconComponent {
  readonly name = input<IconName | undefined>('book');
  private readonly sanitizer = inject(DomSanitizer);
  // Les tracés viennent de ICONS (constantes internes, jamais de l'utilisateur).
  protected readonly paths = computed(() => this.sanitizer.bypassSecurityTrustHtml(
    ICONS[this.name() ?? 'book'] ?? ICONS.book,
  ));
}
