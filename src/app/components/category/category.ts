import { Component, Input, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CategoryData } from '../../pages/home/home';

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './category.html',
  styleUrl: './category.css',
})
export class Category {
  @Input() categoryData!: CategoryData;
  @Input() index: number = 0;
}
