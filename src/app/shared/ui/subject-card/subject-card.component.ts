import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subject } from '../../../core/models/models';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'kx-subject-card',
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './subject-card.component.html',
  styleUrl: './subject-card.component.scss',
})
export class SubjectCardComponent {
  readonly subject = input.required<Subject>();
  readonly route = input.required<string[]>();
}
