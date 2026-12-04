import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'timeAgo', standalone: true, pure: false })
export class TimeAgoPipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) return '—';
    const date  = value instanceof Date ? value : new Date(value);
    const now   = new Date();
    const secs  = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (secs < 5)   return 'just now';
    if (secs < 60)  return `${secs}s ago`;
    const mins = Math.floor(secs / 60);
    if (mins < 60)  return `${mins}m ago`;
    const hrs  = Math.floor(mins / 60);
    if (hrs  < 24)  return `${hrs}h ago`;
    const days = Math.floor(hrs  / 24);
    if (days < 7)   return `${days}d ago`;
    return date.toLocaleDateString();
  }
}