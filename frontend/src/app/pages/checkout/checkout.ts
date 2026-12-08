import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/icon/icon';
import { CartService, CartItem } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { OrderService } from '../../services/order';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, Icon],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})
export class Checkout {
  cart = inject(CartService);
  auth = inject(AuthService);
  private orders = inject(OrderService);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+ ]{8,15}$/)]],
    address: ['', [Validators.required, Validators.minLength(5)]],
    city: ['', Validators.required],
    postalCode: ['', [Validators.required, Validators.pattern(/^[0-9]{4}$/)]],
    notes: ['']
  });

  submitted = signal(false);
  confirmed = signal(false);
  error = signal('');
  orderNumber = signal('');
  orderTotal = signal(0);
  orderItems = signal<CartItem[]>([]);

  constructor() {
    const user = this.auth.currentUser();
    if (user) {
      this.form.patchValue({ fullName: user.fullName });
    }
  }

  invalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  async submit() {
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid || this.cart.items().length === 0) {
      this.form.markAllAsTouched();
      return;
    }

    const items = [...this.cart.items()];
    const order = await this.orders.add(items, this.form.getRawValue());
    if (!order) {
      this.error.set('Commande refus\u00e9e : stock insuffisant ou session expir\u00e9e. Reconnecte-toi puis r\u00e9essaie.');
      return;
    }

    this.orderItems.set(items);
    this.orderTotal.set(order.total);
    this.orderNumber.set(order.id);
    this.cart.clear();
    this.confirmed.set(true);
  }
}