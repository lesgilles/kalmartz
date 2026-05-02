import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TopHeader } from './components/top_header/top_header';
import { Top } from './components/top/top';
import { Menus } from './components/menus/menus';
import { Footer } from './components/footer/footer';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    TopHeader,
    Top,
    Menus,
    Footer
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('kalmartz');
}
