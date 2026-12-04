import { Directive, ElementRef, AfterViewInit, Input } from '@angular/core';

@Directive({ selector: '[appAutofocus]', standalone: true })
export class AutofocusDirective implements AfterViewInit {
  @Input() appAutofocus: boolean = true;
  constructor(private el: ElementRef<HTMLElement>) {}
  ngAfterViewInit() {
    if (this.appAutofocus) {
      setTimeout(() => this.el.nativeElement.focus(), 50);
    }
  }
}