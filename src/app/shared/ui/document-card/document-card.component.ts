import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PdfDocument } from '../../../core/models/models';
import { FileSizePipe } from '../../pipes/file-size.pipe';
import { BadgeComponent } from '../badge/badge.component';
import { ButtonDirective } from '../button/button.directive';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'kx-document-card',
  imports: [BadgeComponent, ButtonDirective, FileSizePipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './document-card.component.html',
  styleUrl: './document-card.component.scss',
})
export class DocumentCardComponent {
  readonly doc = input.required<PdfDocument>();
}
