import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-spinner',
  standalone: true,
  template: `
    <div class="spinner-wrap" [class.full-page]="fullPage">
      <div class="spinner" [style.width.px]="size" [style.height.px]="size"
           [style.border-width.px]="size > 24 ? 3 : 2"></div>
      @if (label) { <span class="spinner-label">{{ label }}</span> }
    </div>
  `,
  styles: [`
    .spinner-wrap { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:12px; }
    .full-page    { position:fixed; inset:0; background:rgba(11,13,18,.7); z-index:9999; }
    .spinner {
      border:2px solid rgba(255,255,255,.1);
      border-top-color:#4F8EF7;
      border-radius:50%;
      animation:spin .75s linear infinite;
    }
    .spinner-label { font-size:12px; color:rgba(255,255,255,.5); }
    @keyframes spin { to { transform:rotate(360deg); } }
  `]
})
export class SpinnerComponent {
  @Input() size: number = 24;
  @Input() label: string = '';
  @Input() fullPage: boolean = false;
}