import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { OrderService } from '../../services/order';
import { Order, OrderStatus } from '../../models/order';

type Filter = OrderStatus | 'ALL';

@Component({
  selector: 'app-admin-orders',
  imports: [DatePipe],
  templateUrl: './admin-orders.html',
  styleUrl: './admin-orders.scss'
})
export class AdminOrders {
  orderService = inject(OrderService);
  statuses: OrderStatus[] = ['EN_ATTENTE', 'EXPEDIEE', 'LIVREE'];

  query = signal('');
  filter = signal<Filter>('ALL');
  selectedId = signal<string | null>(null);

  counts = computed(() => {
    const list = this.orderService.all();
    const result: Record<string, number> = { ALL: list.length, EN_ATTENTE: 0, EXPEDIEE: 0, LIVREE: 0 };
    for (const o of list) {
      result[o.status] = (result[o.status] ?? 0) + 1;
    }
    return result;
  });

  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.filter();
    return this.orderService.all().filter(o => {
      if (f !== 'ALL' && o.status !== f) return false;
      if (!q) return true;
      return [o.id, o.delivery.fullName, o.delivery.phone, o.delivery.city]
        .some(v => (v ?? '').toLowerCase().includes(q));
    });
  });

  selected = computed(
    () => this.orderService.all().find(o => o.id === this.selectedId()) ?? null
  );

  @HostListener('document:keydown.escape')
  onEscape() {
    this.close();
  }

  statusLabel(status: OrderStatus): string {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'EXPEDIEE': return 'Exp\u00e9di\u00e9e';
      case 'LIVREE': return 'Livr\u00e9e';
    }
  }

  onSearch(event: Event) {
    this.query.set((event.target as HTMLInputElement).value);
  }

  setFilter(value: Filter) {
    this.filter.set(value);
  }

  open(id: string) {
    this.selectedId.set(id);
  }

  close() {
    this.selectedId.set(null);
  }

  itemCount(order: Order): number {
    return order.items.reduce((sum, i) => sum + i.quantity, 0);
  }

  stepIndex(order: Order): number {
    return this.statuses.indexOf(order.status);
  }

  nextStatus(order: Order): OrderStatus | null {
    const i = this.stepIndex(order);
    return i >= 0 && i < this.statuses.length - 1 ? this.statuses[i + 1] : null;
  }

  advanceLabel(order: Order): string {
    const next = this.nextStatus(order);
    if (next === 'EXPEDIEE') return 'Marquer comme exp\u00e9di\u00e9e';
    if (next === 'LIVREE') return 'Marquer comme livr\u00e9e';
    return '';
  }

  advance(order: Order) {
    const next = this.nextStatus(order);
    if (next) {
      this.orderService.updateStatus(order.id, next);
    }
  }

  changeStatus(id: string, event: Event) {
    const value = (event.target as HTMLSelectElement).value as OrderStatus;
    this.orderService.updateStatus(id, value);
  }
}