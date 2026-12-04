import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type BadgeVariant = 'success' | 'danger' | 'warning' | 'info' | 'purple' | 'muted';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge" [ngClass]="'badge-' + variant" [class.badge-sm]="size === 'sm'">
      <ng-content></ng-content>
    </span>
  `,
  styles: [`
    :host { display: inline-block; }
    .badge    { display:inline-flex; align-items:center; padding:2px 9px; border-radius:20px; font-size:11px; font-weight:600; border:.5px solid; }
    .badge-sm { padding:1px 7px; font-size:10px; }
    .badge-success { background:rgba(34,201,138,.1);  color:#22C98A; border-color:rgba(34,201,138,.3);  }
    .badge-danger  { background:rgba(247,91,91,.1);   color:#F75B5B; border-color:rgba(247,91,91,.3);   }
    .badge-warning { background:rgba(245,166,35,.1);  color:#F5A623; border-color:rgba(245,166,35,.3);  }
    .badge-info    { background:rgba(79,142,247,.1);  color:#4F8EF7; border-color:rgba(79,142,247,.25); }
    .badge-purple  { background:rgba(167,139,250,.1); color:#A78BFA; border-color:rgba(167,139,250,.3); }
    .badge-muted   { background:rgba(255,255,255,.05);color:rgba(255,255,255,.45); border-color:rgba(255,255,255,.08); }
  `]
})
export class BadgeComponent {
  @Input() variant: BadgeVariant = 'muted';
  @Input() size: 'sm' | 'md' = 'md';
}