// src/app/customer/orders/orders.page.ts
import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { OrderService, Order } from '../../services/order.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, RouterModule],
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss']
})
export class OrdersPage implements OnInit {
  menuOpen = false;
  selectedTab: 'active' | 'history' = 'active';
  selectedOrder: Order | null = null;
  showOrderDetails = false;
  isLoggedIn = false;

  constructor(
    private toastController: ToastController,
    private alertController: AlertController,
    private orderService: OrderService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Check login status immediately
    this.isLoggedIn = this.authService.isLoggedIn;
    
    if (!this.isLoggedIn) {
      this.showLoginPrompt();
    }
    
    // Subscribe to order updates to get real-time changes
    this.orderService.orders$.subscribe(orders => {
      console.log('Orders updated:', orders);
    });
  }

  async showLoginPrompt() {
    const alert = await this.alertController.create({
      header: 'Login Required',
      message: 'Please login to view your orders',
      backdropDismiss: false,
      buttons: [
        {
          text: 'CANCEL',
          role: 'cancel',
          handler: () => {
            this.router.navigate(['/home']);
          }
        },
        {
          text: 'LOGIN',
          handler: () => {
            this.router.navigate(['/login']);
          }
        }
      ]
    });
    await alert.present();
  }

  get activeOrders(): Order[] {
    if (!this.isLoggedIn) return [];
    return this.orderService.getOrders().filter(order => 
      order.status === 'pending' || 
      order.status === 'preparing' || 
      order.status === 'ready'
    );
  }

  get orderHistory(): Order[] {
    if (!this.isLoggedIn) return [];
    return this.orderService.getOrders().filter(order => 
      order.status === 'delivered' || 
      order.status === 'cancelled'
    );
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  switchTab(tab: 'active' | 'history') {
    this.selectedTab = tab;
  }

  viewOrderDetails(order: Order) {
    this.selectedOrder = order;
    this.showOrderDetails = true;
  }

  closeOrderDetails() {
    this.showOrderDetails = false;
    this.selectedOrder = null;
  }

  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      pending: '#FF9800',
      preparing: '#2196F3',
      ready: '#4CAF50',
      delivered: '#4CAF50',
      cancelled: '#F44336'
    };
    return colors[status] || '#999';
  }

  getStatusIcon(status: string): string {
    const icons: { [key: string]: string } = {
      pending: 'time-outline',
      preparing: 'restaurant-outline',
      ready: 'checkmark-done-outline',
      delivered: 'checkmark-circle-outline',
      cancelled: 'close-circle-outline'
    };
    return icons[status] || 'help-outline';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today, ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return 'Yesterday, ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  }

  async reorderItems(order: Order) {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    const alert = await this.alertController.create({
      header: 'Reorder',
      message: `Add ${order.items.length} items to your cart?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Add to Cart',
          handler: () => {
            this.showToast('Items added to cart!', 'success');
          }
        }
      ]
    });
    await alert.present();
  }

  async trackOrder(order: Order) {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    this.showToast('Tracking feature coming soon!', 'primary');
  }

  async cancelOrder(order: Order) {
    if (!this.isLoggedIn) {
      await this.showLoginPrompt();
      return;
    }
    
    const alert = await this.alertController.create({
      header: 'Cancel Order',
      message: `Are you sure you want to cancel order ${order.orderNumber}?`,
      buttons: [
        { text: 'No', role: 'cancel' },
        {
          text: 'Yes, Cancel',
          role: 'destructive',
          handler: () => {
            // Use the OrderService to update the order status
            this.orderService.updateOrderStatus(order.id, 'cancelled');
            this.showToast('Order cancelled', 'warning');
            this.closeOrderDetails();
          }
        }
      ]
    });
    await alert.present();
  }

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'top',
      color
    });
    toast.present();
  }
}