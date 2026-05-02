import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WordpressService } from '../../services/wordpress/wordpress';

@Component({
  selector: 'app-shop-by-category',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './shop_by_category.html',
  styleUrl: './shop_by_category.css'
})
export class ShopByCategory implements OnInit {
  categories: any[] = [];
  isLoading = true;
  isModalOpen = false;

  private wordpressService = inject(WordpressService);
  private cdr = inject(ChangeDetectorRef);

  get displayedCategories() {
    return this.categories.slice(0, 6);
  }

  ngOnInit() {
    this.wordpressService.getAllCategories(100).subscribe({
      next: (data) => {
        this.categories = data.filter(c => c.count > 0).sort((a, b) => a.name.localeCompare(b.name));
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching categories for shop-by-category', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openModal(event: Event) {
    event.preventDefault();
    this.isModalOpen = true;
    document.body.style.overflow = 'hidden';
  }

  closeModal() {
    this.isModalOpen = false;
    document.body.style.overflow = '';
  }
}
