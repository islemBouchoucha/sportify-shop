import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoryService } from '../../services/category';
import { Category } from '../../models/category';

@Component({
  selector: 'app-admin-categories',
  imports: [ReactiveFormsModule],
  templateUrl: './admin-categories.html',
  styleUrl: './admin-categories.scss'
})
export class AdminCategories {
  categoryService = inject(CategoryService);

  name = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  editingId = signal<number | null>(null);
  error = signal('');

  submit() {
    this.error.set('');
    const value = this.name.value.trim();
    if (!value) {
      this.error.set('Le nom est obligatoire.');
      return;
    }

    const id = this.editingId();
    const ok = id === null
      ? this.categoryService.add(value)
      : this.categoryService.rename(id, value);

    if (!ok) {
      this.error.set('Cette catégorie existe déjà.');
      return;
    }
    this.cancel();
  }

  edit(category: Category) {
    this.editingId.set(category.id);
    this.name.setValue(category.name);
    this.error.set('');
  }

  remove(category: Category) {
    if (this.categoryService.countProducts(category.name) > 0) return;
    if (confirm(`Supprimer la catégorie « ${category.name} » ?`)) {
      this.categoryService.remove(category.id);
      if (this.editingId() === category.id) this.cancel();
    }
  }

  cancel() {
    this.editingId.set(null);
    this.name.reset();
    this.error.set('');
  }
}