// src/app/app-routing.module.ts
import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: '', redirectTo: 'splash-screen', pathMatch: 'full' },
  { path: 'admin', redirectTo: 'admin/products', pathMatch: 'full' },

  {
    path: 'splash-screen',
    loadComponent: () =>
      import('./customer/splash-screen/splash-screen.page').then(m => m.SplashScreenPage)
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./customer/login/login.page').then(m => m.LoginPage)
  },

  {
    path: 'signup',
    loadComponent: () =>
      import('./customer/signup/signup.page').then(m => m.SignupPage)
  },

  {
    path: 'home',
    loadComponent: () =>
      import('./customer/home/home.page').then(m => m.HomePage)
    // Removed AuthGuard - home is now accessible without login
  },

  {
    path: 'products',
    loadComponent: () =>
      import('./customer/products/products.page').then(m => m.ProductsPage)
    // Removed AuthGuard - products are now accessible without login
  },

  {
    path: 'cart',
    loadComponent: () =>
      import('./customer/cart/cart.page').then(m => m.CartPage),
    canActivate: [AuthGuard]  // Cart requires login
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./customer/profile/profile.page').then(m => m.ProfilePage),
  },
  {
  path: 'orders',
  loadComponent: () => import('./customer/orders/orders.page').then(m => m.OrdersPage)
  // Remove this line: canActivate: [AuthGuard]
},
  {
    path: 'about',
    loadComponent: () => import('./customer/about/about.page').then(m => m.AboutPage)
    // Removed AuthGuard - about is now accessible without login
  },
  {
    path: 'contact',
    loadComponent: () => import('./customer/contact/contact.page').then(m => m.ContactPage)
    // Removed AuthGuard - contact is now accessible without login
  },
  {
    path: 'developers',
    loadComponent: () => import('./customer/developers/developers.page').then(m => m.DevelopersPage)
    // Removed AuthGuard - developers is now accessible without login
  },
  // In your app-routing.module.ts or routing configuration
{
  path: 'company-history',
  loadComponent: () => import('./customer/company-history/company-history.page').then(m => m.CompanyHistoryPage)
},
  {
    path: 'admin/products',
    loadComponent: () =>
      import('./admin/products/products.page').then(m => m.ProductsPage)
  },
  {
    path: 'admin/orders',
    loadComponent: () => import('./admin/orders/orders.page').then(m => m.AdminOrdersPage)
  },
  {
    path: 'admin/users',
    loadComponent: () => import('./admin/users/users.page').then(m => m.UsersPage)
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}