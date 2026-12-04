import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="topbar">
      <div class="topbar-left">
        <div class="topbar-title">{{ title }}</div>
        @if (subtitle) {
          <div class="topbar-subtitle">{{ subtitle }}</div>
        }
      </div>
      <div class="topbar-right">
        <ng-content></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .topbar {
      height:var(--topbar-height,54px);
      border-bottom:.5px solid var(--border,rgba(255,255,255,.07));
      display:flex; align-items:center; justify-content:space-between;
      padding:0 24px;
      background:var(--bg-surface,#111318);
      flex-shrink:0;
    }
    .topbar-left  { display:flex; flex-direction:column; justify-content:center; }
    .topbar-title { font-size:15px; font-weight:600; color:#fff; letter-spacing:-.2px; }
    .topbar-subtitle { font-size:11px; color:rgba(255,255,255,.4); margin-top:1px; }
    .topbar-right { display:flex; align-items:center; gap:10px; }
  `]
})
export class TopbarComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
}