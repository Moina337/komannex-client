import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fileSize',
  standalone: true,
})
export class FileSizePipe implements PipeTransform {
  transform(sizeBytes: number | undefined): string {
    if (sizeBytes === undefined || !Number.isFinite(sizeBytes) || sizeBytes < 0) return '';

    const units = ['o', 'Ko', 'Mo', 'Go', 'To'];
    let size = sizeBytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024;
      unitIndex++;
    }

    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 }).format(size)} ${units[unitIndex]}`;
  }
}
