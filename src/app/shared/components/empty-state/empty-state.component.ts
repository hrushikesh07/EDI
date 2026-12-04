import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty-state">
      <div class="empty-icon">{{ icon }}</div>
      <div class="empty-title">{{ title }}</div>
      @if (description) {
        <div class="empty-desc">{{ description }}</div>
      }
      <ng-content></ng-content>
    </div>
  `,
  styles: [`
    .empty-state { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:48px 24px; text-align:center; gap:10px; }
    .empty-icon  { font-size:36px; opacity:.35; margin-bottom:4px; }
    .empty-title { font-size:15px; font-weight:600; color:#fff; }
    .empty-desc  { font-size:13px; color:rgba(255,255,255,.45); max-width:320px; line-height:1.6; }
  `]
})
export class EmptyStateComponent {
  @Input() icon: string = '📭';
  @Input() title: string = 'Nothing here';
  @Input() description: string = '';
}