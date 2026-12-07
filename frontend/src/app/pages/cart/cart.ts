import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService, CartItem } from '../../services/cart';

@Component({
  selector: 'app-cart',
  imports: [RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class Cart {
  cart = inject(CartService);

  change(item: CartItem, delta: number) {
    this.cart.setQuantity(item.product.id, item.quantity + delta);
  }

  remove(item: CartItem) {
    this.cart.remove(item.product.id);
  }

  clear() {
    this.cart.clear();
  }
}