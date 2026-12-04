import {
  Directive,
  ElementRef,
  Output,
  EventEmitter,
  HostListener,
  inject
} from '@angular/core';

@Directive({
  selector: '[clickOutside]',
  standalone: true
})
export class ClickOutsideDirective {

  private el = inject(ElementRef);

  @Output() clickOutside = new EventEmitter<MouseEvent>();

  @HostListener('document:click', ['$event'])
  onClick(event: MouseEvent) {
    const target = event.target as Node | null;

    if (!target) return;

    if (!this.el.nativeElement.contains(target)) {
      this.clickOutside.emit(event);
    }
  }
}