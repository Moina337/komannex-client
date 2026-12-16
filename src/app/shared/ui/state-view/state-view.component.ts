import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CatalogState } from '../../../core/models/models';
import { ButtonDirective } from '../button/button.directive';

@Component({
  selector: 'kx-state-view',
  imports: [ButtonDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './state-view.component.html',
  styleUrl: './state-view.component.scss',
})
export class StateViewComponent {
  readonly state = input.required<CatalogState>();
  readonly emptyMessage = input('Aucun sujet pour le moment.');
  readonly errorMessage = input<string | null>(null);
  readonly retry = output<void>();
  protected readonly placeholders = [1, 2, 3];
}
