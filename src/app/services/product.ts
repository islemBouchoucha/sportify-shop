import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Product } from '../models/product';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private url = 'http://localhost:8085/api/products';
  private products = signal<Product[]>([]);
  readonly all = this.products.asReadonly();

  async load(): Promise<void> {
    try {
      this.products.set(await firstValueFrom(this.http.get<Product[]>(this.url)));
    } catch (e) {
      console.error('Backend injoignable', e);
    }
  }

  getAll(): Product[] {
    return this.products();
  }

  getById(id: number): Product | undefined {
    return this.products().find(p => p.id === id);
  }

  getCategories(): string[] {
    return ['Toutes', ...new Set(this.products().map(p => p.category))];
  }

  add(data: Omit<Product, 'id'>) {
    this.http.post<Product>(this.url, data, { headers: this.auth.authHeader() })
      .subscribe({
        next: p => this.products.update(list => [...list, p]),
        error: e => console.error('Ajout refus\u00e9', e)
      });
  }

  update(product: Product) {
    this.http.put<Product>(`${this.url}/${product.id}`, product, { headers: this.auth.authHeader() })
      .subscribe({
        next: saved => this.products.update(list => list.map(p => (p.id === saved.id ? saved : p))),
        error: e => console.error('Modification refus\u00e9e', e)
      });
  }

  remove(id: number) {
    this.http.delete(`${this.url}/${id}`, { headers: this.auth.authHeader() })
      .subscribe({
        next: () => this.products.update(list => list.filter(p => p.id !== id)),
        error: e => console.error('Suppression refus\u00e9e', e)
      });
  }
}