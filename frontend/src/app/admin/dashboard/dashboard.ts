import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { OrderService } from '../../services/order';
import { ProductService } from '../../services/product';
import { OrderStatus } from '../../models/order';

const LOW_STOCK = 5;

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard {
  private orderService = inject(OrderService);
  private auth = inject(AuthService);
  private productService = inject(ProductService);

  statuses: OrderStatus[] = ['EN_ATTENTE', 'EXPEDIEE', 'LIVREE'];
  lowStockLimit = LOW_STOCK;

  stats = computed(() => {
    const list = this.orderService.all();
    const revenue = list.reduce((sum, o) => sum + o.total, 0);
    return {
      orders: list.length,
      pending: list.filter(o => o.status === 'EN_ATTENTE').length,
      revenue,
      average: list.length > 0 ? revenue / list.length : 0,
      users: this.auth.list().length
    };
  });

  breakdown = computed(() => {
    const list = this.orderService.all();
    return this.statuses.map(status => {
      const count = list.filter(o => o.status === status).length;
      return {
        status,
        label: this.statusLabel(status),
        count,
        percent: list.length > 0 ? Math.round((count / list.length) * 100) : 0
      };
    });
  });

  topProducts = computed(() => {
    const totals = new Map<number, { id: number; name: string; category: string; quantity: number; revenue: number }>();
    for (const order of this.orderService.all()) {
      for (const item of order.items) {
        const current = totals.get(item.product.id) ?? {
          id: item.product.id,
          name: item.product.name,
          category: item.product.category,
          quantity: 0,
          revenue: 0
        };
        current.quantity += item.quantity;
        current.revenue += item.product.price * item.quantity;
        totals.set(item.product.id, current);
      }
    }
    const top = [...totals.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
    const max = top.length > 0 ? top[0].quantity : 1;
    return top.map(p => ({ ...p, percent: Math.round((p.quantity / max) * 100) }));
  });

  lowStock = computed(() =>
    this.productService
      .all()
      .filter(p => p.stock <= LOW_STOCK)
      .sort((a, b) => a.stock - b.stock)
  );

  lowStockShown = computed(() => this.lowStock().slice(0, 6));

  recent = computed(() => this.orderService.all().slice(0, 5));

  statusLabel(status: OrderStatus): string {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'EXPEDIEE': return 'Exp\u00e9di\u00e9e';
      case 'LIVREE': return 'Livr\u00e9e';
    }
  }
}