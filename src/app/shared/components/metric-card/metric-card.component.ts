import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type MetricColor = 'default' | 'red' | 'green' | 'blue' | 'amber';

@Component({
  selector: 'app-metric-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="metric-card" [ngClass]="'metric-' + color">
      <div class="metric-label">{{ label }}</div>
      <div class="metric-value">{{ value }}</div>
      @if (change !== undefined) {
        <div class="metric-change" [class.up]="changePositive" [class.down]="!changePositive">
          {{ changePositive ? '↑' : '↓' }} {{ changeSuffix }}
        </div>
      }
      @if (subtext) {
        <div class="metric-sub">{{ subtext }}</div>
      }
    </div>
  `,
  styles: [`
    .metric-card  { background:var(--bg-surface); border:.5px solid var(--border); border-radius:12px; padding:18px 20px; }
    .metric-red   { border-color:rgba(247,91,91,.25);  }
    .metric-green { border-color:rgba(34,201,138,.25); }
    .metric-blue  { border-color:rgba(79,142,247,.25); }
    .metric-amber { border-color:rgba(245,166,35,.25); }
    .metric-label { font-size:11px; text-transform:uppercase; letter-spacing:.6px; color:rgba(255,255,255,.45); margin-bottom:8px; }
    .metric-value { font-size:28px; font-weight:700; color:#fff; line-height:1; margin-bottom:6px; }
    .metric-red   .metric-value { color:#F75B5B; }
    .metric-green .metric-value { color:#22C98A; }
    .metric-blue  .metric-value { color:#4F8EF7; }
    .metric-amber .metric-value { color:#F5A623; }
    .metric-change { font-size:12px; }
    .up   { color:#22C98A; }
    .down { color:#F75B5B; }
    .metric-sub { font-size:11px; color:rgba(255,255,255,.4); margin-top:2px; }
  `]
})
export class MetricCardComponent {
  @Input() label: string = '';
  @Input() value: string | number = '';
  @Input() change?: number;
  @Input() changeSuffix: string = '';
  @Input() changePositive: boolean = true;
  @Input() subtext: string = '';
  @Input() color: MetricColor = 'default';
}