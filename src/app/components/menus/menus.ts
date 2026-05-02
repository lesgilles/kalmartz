import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WordpressService } from '../../services/wordpress/wordpress';

@Component({
  selector: 'app-menus',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menus.html',
  styleUrl: './menus.css'
})
export class Menus implements OnInit {
  isMenuOpen = false;
  isModalOpen = false;
  categories: any[] = [];
  isLoading = true;

  private wordpressService = inject(WordpressService);
  private cdr = inject(ChangeDetectorRef);

  get displayedCategories() {
    return this.categories.slice(0, 10);
  }

  ngOnInit() {
    // Fetch all categories recursively for the sidebar menu
    this.wordpressService.getAllCategories(100).subscribe({
      next: (data) => {
        this.categories = data.filter(c => c.count > 0).sort((a, b) => a.name.localeCompare(b.name));
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching all categories for menu', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  openModal(event: Event) {
    event.preventDefault();
    this.isModalOpen = true;
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }

  closeModal() {
    this.isModalOpen = false;
    document.body.style.overflow = ''; // Restore background scrolling
  }
}
