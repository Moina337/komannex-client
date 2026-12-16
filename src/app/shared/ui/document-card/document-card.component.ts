import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PdfDocument } from '../../../core/models/models';
import { BadgeComponent } from '../badge/badge.component';
import { ButtonDirective } from '../button/button.directive';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'kx-document-card',
  imports: [BadgeComponent, ButtonDirective, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './document-card.component.html',
  styleUrl: './document-card.component.scss',
})
export class DocumentCardComponent {
  readonly doc = input.required<PdfDocument>();

  protected formatSize(sizeBytes: number | undefined): string {
    if (sizeBytes === undefined) return '';
    return new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(sizeBytes / (1024 * 1024)) + ' Mo';
  }
}
