import { Component, OnInit, inject, ChangeDetectorRef, AfterViewInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Sliders } from '../../components/sliders/sliders'; 
import { Deals } from '../../components/deals/deals';
import { TopSellers } from '../../components/top_sellers/top_sellers'; 
import { ShopByCategory } from '../../components/shop_by_category/shop_by_category';
import { Newsletter } from '../../components/newsletter/newsletter';
import { TopHeader } from '../../components/top_header/top_header';
import { NextTop } from '../../components/next_top/next_top';
import { Top } from '../../components/top/top';
import { Category } from '../../components/category/category';
import { WordpressService } from '../../services/wordpress/wordpress';

export interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
}

export interface CategoryData {
  id: number;
  name: string;
  products: Product[];
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    Sliders, 
    Deals,
    TopSellers, 
    ShopByCategory,
    Newsletter,
    TopHeader,
    NextTop,
    Top,
    Category
  ],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('loadMoreAnchor') loadMoreAnchor!: ElementRef;
  private observer: IntersectionObserver | null = null;
  private wordpressService = inject(WordpressService);
  private cdr = inject(ChangeDetectorRef);
  
  displayedCategories: CategoryData[] = [];
  currentPage = 1;
  isLoading = false;
  hasMore = true;
  
  ngOnInit() {
    // Auto-load 25 categories initially
    this.autoLoadUpTo(25);
  }

  loadMoreCategories() {
    // When the user clicks the load more button, auto-load 6 more categories
    this.autoLoadUpTo(this.displayedCategories.length + 6);
  }

  ngAfterViewInit() {
    this.observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        if (!this.isLoading && this.hasMore) {
          this.loadMoreCategories();
        }
      }
    }, { rootMargin: '400px' }); // Trigger a bit before the user reaches the bottom

    if (this.loadMoreAnchor) {
      this.observer.observe(this.loadMoreAnchor.nativeElement);
    }
  }

  ngOnDestroy() {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  autoLoadUpTo(targetCount: number) {
    if (this.isLoading || !this.hasMore || this.displayedCategories.length >= targetCount) {
      return;
    }
    
    this.isLoading = true;
    const itemsPerPage = 25; // Fetching from Firestore is fast, fetch 25 at once

    this.wordpressService.getCategoriesWithProducts(this.currentPage, itemsPerPage).subscribe({
      next: (response) => {
        if (response.rawLength < itemsPerPage) {
          this.hasMore = false; // No more categories to load from WP
        }
        
        // Filter out categories that didn't return any products from the second pass
        const categoriesWithProducts = response.data.filter(cat => cat.products && cat.products.length > 0);
        
        this.displayedCategories = [...this.displayedCategories, ...categoriesWithProducts];
        this.displayedCategories.sort((a, b) => a.name.localeCompare(b.name));
        this.currentPage++;
        this.isLoading = false;
        this.cdr.detectChanges();

        // Auto-fetch the next page if we haven't reached our target yet
        if (this.displayedCategories.length < targetCount && this.hasMore) {
          this.autoLoadUpTo(targetCount);
        }
      },
      error: (error) => {
        console.error('Error fetching categories from WordPress:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
