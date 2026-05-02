import { Injectable, inject } from '@angular/core';
import { Observable, from, map } from 'rxjs';
import { CategoryData, Product } from '../../pages/home/home';
import { Firestore, collection, getDocs, query, limit, startAfter, where, orderBy, DocumentData, QueryDocumentSnapshot } from '@angular/fire/firestore';

@Injectable({
  providedIn: 'root',
})
export class WordpressService {
  private firestore = inject(Firestore);

  private lastVisibleCategoryDoc: QueryDocumentSnapshot<DocumentData> | null = null;
  private currentCategoryPage: number = 1;

  /**
   * Fetches a batch of categories.
   */
  getCategories(page: number = 1, perPage: number = 10): Observable<any[]> {
    const categoriesRef = collection(this.firestore, 'categories');
    
    let q;
    if (page === 1) {
      q = query(categoriesRef, orderBy('name', 'asc'), limit(perPage));
    } else if (this.lastVisibleCategoryDoc) {
      q = query(categoriesRef, orderBy('name', 'asc'), startAfter(this.lastVisibleCategoryDoc), limit(perPage));
    } else {
      q = query(categoriesRef, orderBy('name', 'asc'), limit(perPage));
    }

    return from(getDocs(q)).pipe(
      map(snapshot => {
        if (!snapshot.empty) {
          this.lastVisibleCategoryDoc = snapshot.docs[snapshot.docs.length - 1];
        }
        return snapshot.docs.map(doc => doc.data());
      })
    );
  }

  /**
   * Fetches all categories.
   */
  getAllCategories(perPage: number = 100): Observable<any[]> {
    const categoriesRef = collection(this.firestore, 'categories');
    const q = query(categoriesRef, orderBy('name', 'asc'));
    
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => doc.data()))
    );
  }

  /**
   * Fetches products for a specific category ID.
   */
  getProductsByCategory(categoryId: number, limitCount: number = 4): Observable<Product[]> {
    const productsRef = collection(this.firestore, 'products');
    const q = query(productsRef, where('categoryId', '==', categoryId), limit(limitCount));
    
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => doc.data() as Product))
    );
  }

  /**
   * Fetches a batch of categories and simultaneously fetches products.
   * The products are already embedded inside the categories collection by our seed script.
   */
  getCategoriesWithProducts(page: number, perPage: number): Observable<{ data: CategoryData[], rawLength: number }> {
    const categoriesRef = collection(this.firestore, 'categories');
    
    let q;
    if (page === 1) {
      this.lastVisibleCategoryDoc = null;
      this.currentCategoryPage = 1;
      q = query(categoriesRef, orderBy('name', 'asc'), limit(perPage));
    } else if (this.lastVisibleCategoryDoc && page === this.currentCategoryPage + 1) {
      q = query(categoriesRef, orderBy('name', 'asc'), startAfter(this.lastVisibleCategoryDoc), limit(perPage));
    } else {
      q = query(categoriesRef, orderBy('name', 'asc'), limit(perPage));
    }

    return from(getDocs(q)).pipe(
      map(snapshot => {
        if (!snapshot.empty) {
          this.lastVisibleCategoryDoc = snapshot.docs[snapshot.docs.length - 1];
          this.currentCategoryPage = page;
        }

        const data = snapshot.docs.map(doc => doc.data() as CategoryData);
        
        return {
          data: data,
          rawLength: snapshot.docs.length
        };
      })
    );
  }
}
