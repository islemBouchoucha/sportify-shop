import { Injectable, computed, effect, signal } from '@angular/core';
import { Product } from '../models/product';

export interface CartItem {
  product: Product;
  quantity: number;
}

const KEY = 'sportify.cart';

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.filter(
      (i: CartItem) =>
        i && i.product && typeof i.product.id === 'number' && typeof i.quantity === 'number' && i.quantity > 0
    );
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<CartItem[]>(loadCart());

  count = computed(() =>
    this.items().reduce((sum, i) => sum + i.quantity, 0)
  );

  total = computed(() =>
    this.items().reduce((sum, i) => sum + i.product.price * i.quantity, 0)
  );

  constructor() {
    effect(() => {
      const list = this.items();
      try {
        localStorage.setItem(KEY, JSON.stringify(list));
      } catch {
        // stockage indisponible : le panier reste en mémoire
      }
    });
  }

  add(product: Product, quantity = 1) {
    this.items.update(list => {
      const existing = list.find(i => i.product.id === product.id);
      if (existing) {
        return list.map(i =>
          i.product.id === product.id
            ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) }
            : i
        );
      }
      return [...list, { product, quantity: Math.min(quantity, product.stock) }];
    });
  }

  remove(productId: number) {
    this.items.update(list => list.filter(i => i.product.id !== productId));
  }

  setQuantity(productId: number, quantity: number) {
    this.items.update(list =>
      list.map(i =>
        i.product.id === productId
          ? { ...i, quantity: Math.max(1, Math.min(quantity, i.product.stock)) }
          : i
      )
    );
  }

  clear() {
    this.items.set([]);
  }
}