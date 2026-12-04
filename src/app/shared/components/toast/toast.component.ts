import { Injectable, signal } from '@angular/core';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Toast {
  id:      string;
  message: string;
  type:    'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts = signal<Toast[]>([]);

  show(message: string, type: Toast['type'] = 'info', duration = 4000): void {
    const id = Math.random().toString(36).slice(2);
    this.toasts.update(list => [...list, { id, message, type, duration }]);
    setTimeout(() => this.remove(id), duration);
  }

  success(msg: string) { this.show(msg, 'success'); }
  error(msg: string)   { this.show(msg, 'error'); }
  warning(msg: string) { this.show(msg, 'warning'); }
  info(msg: string)    { this.show(msg, 'info'); }

  remove(id: string) {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }
}

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of service.toasts(); track toast.id) {
        <div class="toast" [ngClass]="'toast-' + toast.type"
             (click)="service.remove(toast.id)">
          <span class="toast-icon">{{ icons[toast.type] }}</span>
          <span class="toast-msg">{{ toast.message }}</span>
          <button class="toast-close">✕</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position:fixed; bottom:24px; right:24px; z-index:9999;
      display:flex; flex-direction:column; gap:8px; max-width:360px;
    }
    .toast {
      display:flex; align-items:center; gap:10px;
      padding:12px 16px; border-radius:10px; cursor:pointer;
      border:.5px solid; font-size:13px;
      animation:toastIn .25s ease;
    }
    @keyframes toastIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:none; } }
    .toast-success { background:rgba(34,201,138,.12);  border-color:rgba(34,201,138,.3);  color:#22C98A; }
    .toast-error   { background:rgba(247,91,91,.12);   border-color:rgba(247,91,91,.3);   color:#F75B5B; }
    .toast-warning { background:rgba(245,166,35,.12);  border-color:rgba(245,166,35,.3);  color:#F5A623; }
    .toast-info    { background:rgba(79,142,247,.12);  border-color:rgba(79,142,247,.3);  color:#4F8EF7; }
    .toast-icon    { font-size:16px; flex-shrink:0; }
    .toast-msg     { flex:1; color:rgba(255,255,255,.85); }
    .toast-close   { background:none; border:none; color:rgba(255,255,255,.4); cursor:pointer; padding:0; font-size:12px; }
  `]
})
export class ToastContainerComponent {
  icons = { success:'✓', error:'✕', warning:'⚠', info:'ℹ' };
  constructor(public service: ToastService) {}
}