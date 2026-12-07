import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../../models/product';
import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss'
})
export class ProductDetail {
  private route = inject(ActivatedRoute);
  private service = inject(ProductService);
  private cart = inject(CartService);

  product = signal<Product | undefined>(undefined);
  quantity = signal(1);
  added = signal(false);

  constructor() {
    this.route.paramMap.subscribe(params => {
      this.product.set(this.service.getById(Number(params.get('id'))));
      this.quantity.set(1);
      this.added.set(false);
    });
  }

  increase() {
    const p = this.product();
    if (p && this.quantity() < p.stock) {
      this.quantity.update(q => q + 1);
    }
  }

  decrease() {
    if (this.quantity() > 1) {
      this.quantity.update(q => q - 1);
    }
  }

  addToCart() {
    const p = this.product();
    if (!p) return;
    this.cart.add(p, this.quantity());
    this.added.set(true);
  }
}