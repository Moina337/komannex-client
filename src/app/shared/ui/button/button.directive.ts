import { Directive, booleanAttribute, input } from '@angular/core';

/** Bouton réutilisable : <a kxButton> ou <button kxButton variant="secondary"> */
@Directive({
  selector: 'a[kxButton], button[kxButton]',
  host: {
    class: 'kx-btn',
    '[class.kx-btn--primary]': 'variant() === "primary"',
    '[class.kx-btn--secondary]': 'variant() === "secondary"',
    '[class.kx-btn--block]': 'block()',
    '[class.kx-btn--icon]': 'icon()',
  },
})
export class ButtonDirective {
  readonly variant = input<'primary' | 'secondary'>('primary');
  readonly block = input(false, { transform: booleanAttribute });
  readonly icon = input(false, { transform: booleanAttribute });
}
