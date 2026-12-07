import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CartItem } from './cart';
import { AuthService } from './auth';
import { ProductService } from './product';
import { Delivery, Order, OrderStatus } from '../models/order';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private products = inject(ProductService);
  private url = 'http://localhost:8085/api/orders';
  private orders = signal<Order[]>([]);
  readonly all = this.orders.asReadonly();

  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      untracked(() => {
        if (user) {
          this.load();
        } else {
          this.orders.set([]);
        }
      });
    });
  }

  async load(): Promise<void> {
    try {
      const path = this.auth.isAdmin() ? this.url : `${this.url}/mine`;
      const list = await firstValueFrom(
        this.http.get<Order[]>(path, { headers: this.auth.authHeader() })
      );
      this.orders.set(list);
    } catch (e) {
      console.error('Impossible de charger les commandes', e);
    }
  }

  async add(items: CartItem[], delivery: Delivery): Promise<Order | null> {
    try {
      const body = {
        items: items.map(i => ({ productId: i.product.id, quantity: i.quantity })),
        delivery
      };
      const order = await firstValueFrom(
        this.http.post<Order>(this.url, body, { headers: this.auth.authHeader() })
      );
      this.orders.update(list => [order, ...list]);
      await this.products.load();
      return order;
    } catch {
      return null;
    }
  }

  forUser(userId: number): Order[] {
    return this.orders().filter(o => o.userId === userId);
  }

  async updateStatus(id: string, status: OrderStatus): Promise<void> {
    try {
      const saved = await firstValueFrom(
        this.http.put<Order>(`${this.url}/${id}/status`, { status }, { headers: this.auth.authHeader() })
      );
      this.orders.update(list => list.map(o => (o.id === saved.id ? saved : o)));
    } catch (e) {
      console.error('Changement de statut impossible', e);
    }
  }
}