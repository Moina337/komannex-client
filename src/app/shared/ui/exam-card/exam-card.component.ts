import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Exam } from '../../../core/models/models';
import { ButtonDirective } from '../button/button.directive';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'kx-exam-card',
  imports: [RouterLink, ButtonDirective, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './exam-card.component.html',
  styleUrl: './exam-card.component.scss',
})
export class ExamCardComponent {
  readonly exam = input.required<Exam>();
}
