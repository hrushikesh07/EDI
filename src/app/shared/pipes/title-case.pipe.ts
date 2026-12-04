import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'titlecase', standalone: true })
export class TitleCasePipe implements PipeTransform {
  transform(value: string | null | undefined): string {
    if (!value) return '';
    return value.replace(/\w\S*/g, txt => txt.charAt(0).toUpperCase() + txt.substring(1).toLowerCase());
  }
}