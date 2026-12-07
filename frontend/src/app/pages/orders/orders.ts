import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { OrderService } from '../../services/order';
import { OrderStatus } from '../../models/order';

@Component({
  selector: 'app-orders',
  imports: [RouterLink, DatePipe],
  templateUrl: './orders.html',
  styleUrl: './orders.scss'
})
export class Orders {
  auth = inject(AuthService);
  private orderService = inject(OrderService);

  orders = computed(() => {
    const user = this.auth.currentUser();
    return user ? this.orderService.forUser(user.id) : [];
  });

  statusLabel(status: OrderStatus): string {
    switch (status) {
      case 'EN_ATTENTE': return 'En attente';
      case 'EXPEDIEE': return 'Expédiée';
      case 'LIVREE': return 'Livrée';
    }
  }
}