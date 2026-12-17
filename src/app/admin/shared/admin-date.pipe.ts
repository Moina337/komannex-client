import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'adminDate',
  standalone: true,
})
export class AdminDatePipe implements PipeTransform {
  transform(value: string): string {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return '';

    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  }
}
