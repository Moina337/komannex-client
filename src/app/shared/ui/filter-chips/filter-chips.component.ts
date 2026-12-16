import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface FilterChip {
  label: string;
  route: string[];
  selected?: boolean;
  queryParams?: { year?: string | number | null };
}

@Component({
  selector: 'kx-filter-chips',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './filter-chips.component.html',
  styleUrl: './filter-chips.component.scss',
})
export class FilterChipsComponent {
  readonly label = input.required<string>();
  readonly items = input.required<FilterChip[]>();
}
