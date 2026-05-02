import { Component } from '@angular/core';
import { Menus } from '../menus/menus';
import { Sliders } from '../sliders/sliders'; 

@Component({
  selector: 'app-next-top',
  standalone: true,
  imports: [Menus,Sliders],
  templateUrl: './next_top.html',
  styleUrl: './next_top.css'
})
export class NextTop {
}
