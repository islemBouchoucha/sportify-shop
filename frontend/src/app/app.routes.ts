import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Products } from './pages/products/products';
import { ProductDetail } from './pages/product-detail/product-detail';
import { Cart } from './pages/cart/cart';
import { Checkout } from './pages/checkout/checkout';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Profile } from './pages/profile/profile';
import { Orders } from './pages/orders/orders';
import { Contact } from './pages/contact/contact';
import { NotFound } from './pages/not-found/not-found';
import { AdminLayout } from './admin/admin-layout/admin-layout';
import { Dashboard } from './admin/dashboard/dashboard';
import { AdminProducts } from './admin/admin-products/admin-products';
import { AdminCategories } from './admin/admin-categories/admin-categories';
import { AdminOrders } from './admin/admin-orders/admin-orders';
import { AdminUsers } from './admin/admin-users/admin-users';
import { adminGuard, authGuard } from './guards/guards';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'products', component: Products },
  { path: 'products/:id', component: ProductDetail },
  { path: 'cart', component: Cart },
  { path: 'checkout', component: Checkout, canActivate: [authGuard] },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'profile', component: Profile, canActivate: [authGuard] },
  { path: 'orders', component: Orders, canActivate: [authGuard] },
  { path: 'contact', component: Contact },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'products', component: AdminProducts },
      { path: 'categories', component: AdminCategories },
      { path: 'orders', component: AdminOrders },
      { path: 'users', component: AdminUsers }
    ]
  },
  { path: '**', component: NotFound }
];