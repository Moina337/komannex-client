import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'kx-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.green]': 'tone() === "green"' },
  template: `<ng-content />`,
  styles: `
    :host { display: inline-flex; font: 700 12px/1 var(--font-text); padding: 6px 10px; border-radius: 99px; background: var(--c-badge-navy-bg); color: var(--c-title); }
    :host(.green) { background: var(--c-badge-green-bg); color: var(--c-badge-green); }
  `,
})
export class BadgeComponent {
  readonly tone = input<'navy' | 'green'>('navy');
}
