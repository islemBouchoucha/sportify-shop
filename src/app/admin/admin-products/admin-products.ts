import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../services/product';
import { CategoryService } from '../../services/category';
import { Product } from '../../models/product';

@Component({
  selector: 'app-admin-products',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-products.html',
  styleUrl: './admin-products.scss'
})
export class AdminProducts {
  productService = inject(ProductService);
  categoryService = inject(CategoryService);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0), Validators.pattern(/^[0-9]+$/)]],
    category: ['', Validators.required]
  });

  editingId = signal<number | null>(null);
  submitted = signal(false);

  invalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.touched || this.submitted());
  }

  submit() {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const id = this.editingId();

    if (id === null) {
      this.productService.add(value);
    } else {
      this.productService.update({ id, ...value });
    }
    this.reset();
  }

  edit(product: Product) {
    this.editingId.set(product.id);
    this.submitted.set(false);
    this.form.setValue({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      category: product.category
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  remove(product: Product) {
    if (confirm(`Supprimer « ${product.name} » ?`)) {
      this.productService.remove(product.id);
      if (this.editingId() === product.id) this.reset();
    }
  }

  reset() {
    this.editingId.set(null);
    this.submitted.set(false);
    this.form.reset();
  }
}