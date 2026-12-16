import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { ButtonDirective } from '../button/button.directive';

@Component({
  selector: 'kx-search-bar',
  imports: [ButtonDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
})
export class SearchBarComponent {
  private static nextId = 0;
  protected readonly id = `kx-search-${SearchBarComponent.nextId++}`;
  readonly initialValue = input('');
  readonly placeholder = input('Rechercher un sujet, une matière ou une année...');
  readonly searched = output<string>();
  readonly valueChange = output<string>();
  protected readonly value = signal('');

  constructor() {
    effect(() => this.value.set(this.initialValue()));
  }

  protected onInput(e: Event) {
    const value = (e.target as HTMLInputElement).value;
    this.value.set(value);
    this.valueChange.emit(value.trim());
  }
  protected submit(e: Event) { e.preventDefault(); this.searched.emit(this.value().trim()); }
}
