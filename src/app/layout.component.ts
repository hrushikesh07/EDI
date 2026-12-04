import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  standalone: true,
  selector: 'app-layout',
  imports: [RouterOutlet, CommonModule],
  template: `
    <router-outlet />
  `
})
export class LayoutComponent {}