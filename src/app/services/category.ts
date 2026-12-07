import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Category } from '../models/category';
import { ProductService } from './product';
import { AuthService } from './auth';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private products = inject(ProductService);
  private url = 'http://localhost:8085/api/categories';
  private categories = signal<Category[]>([]);
  readonly all = this.categories.asReadonly();

  async load(): Promise<void> {
    try {
      this.categories.set(await firstValueFrom(this.http.get<Category[]>(this.url)));
    } catch (e) {
      console.error('Backend injoignable', e);
    }
  }

  countProducts(name: string): number {
    return this.products.all().filter(p => p.category === name).length;
  }

  private exists(name: string, exceptId?: number): boolean {
    return this.categories().some(c => c.id !== exceptId && c.name.toLowerCase() === name.toLowerCase());
  }

  add(name: string): boolean {
    const clean = name.trim();
    if (!clean || this.exists(clean)) return false;
    this.http.post(this.url, { name: clean }, { headers: this.auth.authHeader() })
      .subscribe({ next: () => this.load(), error: e => console.error('Ajout refus\u00e9', e) });
    return true;
  }

  rename(id: number, name: string): boolean {
    const clean = name.trim();
    if (!clean || this.exists(clean, id)) return false;
    this.http.put(`${this.url}/${id}`, { name: clean }, { headers: this.auth.authHeader() })
      .subscribe({
        next: () => {
          this.load();
          this.products.load();
        },
        error: e => console.error('Modification refus\u00e9e', e)
      });
    return true;
  }

  remove(id: number): boolean {
    const current = this.categories().find(c => c.id === id);
    if (!current || this.countProducts(current.name) > 0) return false;
    this.http.delete(`${this.url}/${id}`, { headers: this.auth.authHeader() })
      .subscribe({ next: () => this.load(), error: e => console.error('Suppression refus\u00e9e', e) });
    return true;
  }
}