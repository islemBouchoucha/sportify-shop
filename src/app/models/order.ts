import { CartItem } from '../services/cart';

export type OrderStatus = 'EN_ATTENTE' | 'EXPEDIEE' | 'LIVREE';

export interface Delivery {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  notes: string;
}

export interface Order {
  id: string;
  userId: number;
  date: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  delivery: Delivery;
}