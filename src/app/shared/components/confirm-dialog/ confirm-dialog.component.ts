import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (visible) {
      <div class="overlay" (click)="cancel()">
        <div class="dialog" (click)="$event.stopPropagation()">
          <div class="dialog-icon" [ngClass]="'icon-' + variant">{{ variantIcon }}</div>
          <div class="dialog-title">{{ title }}</div>
          <div class="dialog-desc">{{ description }}</div>
          <div class="dialog-actions">
            <button class="btn-cancel" (click)="cancel()">{{ cancelLabel }}</button>
            <button class="btn-confirm" [ngClass]="'confirm-' + variant" (click)="confirm()">
              {{ confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .overlay {
      position:fixed; inset:0; background:rgba(0,0,0,.65); z-index:1000;
      display:flex; align-items:center; justify-content:center; padding:24px;
      animation:fadein .15s ease;
    }
    @keyframes fadein { from { opacity:0; } to { opacity:1; } }

    .dialog {
      background:#181C26; border:.5px solid rgba(255,255,255,.1); border-radius:16px;
      padding:32px; max-width:400px; width:100%; text-align:center;
      animation:slidein .2s ease;
    }
    @keyframes slidein { from { transform:translateY(-12px); opacity:0; } to { transform:none; opacity:1; } }

    .dialog-icon { font-size:36px; margin-bottom:16px; }
    .dialog-title { font-size:17px; font-weight:600; color:#fff; margin-bottom:8px; }
    .dialog-desc  { font-size:13px; color:rgba(255,255,255,.5); line-height:1.6; margin-bottom:24px; }

    .dialog-actions { display:flex; gap:10px; }
    .btn-cancel, .btn-confirm {
      flex:1; padding:10px; border-radius:8px; font-size:13px; font-weight:500;
      cursor:pointer; font-family:var(--font-sans,sans-serif);
    }
    .btn-cancel { background:transparent; border:.5px solid rgba(255,255,255,.15); color:rgba(255,255,255,.65); }
    .btn-cancel:hover { background:rgba(255,255,255,.05); }
    .confirm-danger  { background:#F75B5B; border:none; color:#fff; }
    .confirm-warning { background:#F5A623; border:none; color:#fff; }
    .confirm-success { background:#22C98A; border:none; color:#fff; }
    .confirm-info    { background:#4F8EF7; border:none; color:#fff; }
  `]
})
export class ConfirmDialogComponent {
  @Input() visible:      boolean = false;
  @Input() title:        string  = 'Are you sure?';
  @Input() description:  string  = '';
  @Input() confirmLabel: string  = 'Confirm';
  @Input() cancelLabel:  string  = 'Cancel';
  @Input() variant: 'danger' | 'warning' | 'success' | 'info' = 'danger';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  get variantIcon(): string {
    const map = { danger:'⚠️', warning:'⚡', success:'✅', info:'ℹ️' };
    return map[this.variant];
  }

  confirm() { this.confirmed.emit(); }
  cancel()  { this.cancelled.emit(); }
}