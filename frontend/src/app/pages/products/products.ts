import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-products',
  imports: [RouterLink, Icon],
  templateUrl: './products.html',
  styleUrl: './products.scss'
})
export class Products {
  private service = inject(ProductService);
  private route = inject(ActivatedRoute);

  products = this.service.getAll();
  categories = this.service.getCategories();

  selectedCategory = signal('Toutes');
  search = signal('');

  filtered = computed(() => {
    const term = this.search().toLowerCase().trim();
    const cat = this.selectedCategory();
    return this.products.filter(p =>
      (cat === 'Toutes' || p.category === cat) &&
      p.name.toLowerCase().includes(term)
    );
  });

  constructor() {
    // permet d'arriver depuis l'accueil avec /products?category=Boxe
    this.route.queryParamMap.subscribe(params => {
      const cat = params.get('category');
      this.selectedCategory.set(cat && this.categories.includes(cat) ? cat : 'Toutes');
    });
  }
}