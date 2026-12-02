// src/app/admin/orders/orders.page.ts
import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { OrderService, Order } from '../../services/order.service';
import { AuthService, User } from '../../services/auth.service'; // Import User type

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, RouterModule],
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss']
})
export class AdminOrdersPage implements OnInit {
  menuOpen = false;
  selectedTab: 'active' | 'history' = 'active';
  selectedOrder: Order | null = null;
  showOrderDetails = false;
  currentPage = 'orders';
  
  // Add currentUser property with proper typing
  currentUser: User | null = null;
  
  // Search and filter properties
  searchText = '';
  filterStatus = 'all';
  filterDateRange = 'all';
  viewMode = 'list'; // 'list' or 'grid'

  // Use orders from OrderService instead of static data
  orders: Order[] = [];

  constructor(
    private toastController: ToastController,
    private alertController: AlertController,
    private orderService: OrderService,
    private authService: AuthService // Inject AuthService
  ) {}

  ngOnInit() {
    // Set current page for active link
    this.currentPage = 'orders';
    
    // Get current user from AuthService
    this.authService.currentUser$.subscribe((user: User | null) => {
      this.currentUser = user;
    });
    
    // Subscribe to orders from OrderService
    this.orderService.allOrders$.subscribe(orders => {
      this.orders = orders;
    });
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
    
    // Add class to body to handle content shift
    if (this.menuOpen) {
      document.body.classList.add('sidebar-open');
    } else {
      document.body.classList.remove('sidebar-open');
    }
  }

  get activeOrders(): Order[] {
    return this.orders.filter(order => 
      order.status === 'pending' || 
      order.status === 'preparing' || 
      order.status === 'ready'
    );
  }

  get orderHistory(): Order[] {
    return this.orders.filter(order => 
      order.status === 'delivered' || 
      order.status === 'cancelled'
    );
  }

  // Filter orders based on search text and filters
  getFilteredOrders(): Order[] {
    let filteredOrders = this.selectedTab === 'active' ? this.activeOrders : this.orderHistory;
    
    // Apply search filter
    if (this.searchText) {
      filteredOrders = filteredOrders.filter(order => 
        order.orderNumber.toLowerCase().includes(this.searchText.toLowerCase()) ||
        order.customerName?.toLowerCase().includes(this.searchText.toLowerCase()) ||
        order.deliveryAddress.name.toLowerCase().includes(this.searchText.toLowerCase())
      );
    }
    
    // Apply status filter
    if (this.filterStatus !== 'all') {
      filteredOrders = filteredOrders.filter(order => order.status === this.filterStatus);
    }
    
    // Apply date range filter
    if (this.filterDateRange !== 'all') {
      const now = new Date();
      
      if (this.filterDateRange === 'today') {
        filteredOrders = filteredOrders.filter(order => {
          const date = new Date(order.date);
          return date.toDateString() === now.toDateString();
        });
      } else if (this.filterDateRange === 'week') {
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        filteredOrders = filteredOrders.filter(order => {
          const date = new Date(order.date);
          return date >= weekAgo;
        });
      } else if (this.filterDateRange === 'month') {
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        filteredOrders = filteredOrders.filter(order => {
          const date = new Date(order.date);
          return date >= monthAgo;
        });
      }
    }
    
    return filteredOrders;
  }

  // Get order statistics
  get orderStats() {
    const pending = this.orders.filter(o => o.status === 'pending').length;
    const preparing = this.orders.filter(o => o.status === 'preparing').length;
    const ready = this.orders.filter(o => o.status === 'ready').length;
    const delivered = this.orders.filter(o => o.status === 'delivered').length;
    const cancelled = this.orders.filter(o => o.status === 'cancelled').length;
    
    return { pending, preparing, ready, delivered, cancelled };
  }

  // Calculate total revenue from delivered orders
  get totalRevenue() {
    return this.orders
      .filter(order => order.status === 'delivered')
      .reduce((sum, order) => sum + order.total, 0);
  }

  switchTab(tab: 'active' | 'history') {
    this.selectedTab = tab;
  }

  toggleViewMode() {
    this.viewMode = this.viewMode === 'list' ? 'grid' : 'list';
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

  // Admin actions - use OrderService to update status
  async updateOrderStatus(order: Order, newStatus: string) {
    const statusMessages: { [key: string]: string } = {
      'pending': 'Order marked as pending',
      'preparing': 'Order marked as preparing',
      'ready': 'Order marked as ready for delivery',
      'delivered': 'Order marked as delivered',
      'cancelled': 'Order marked as cancelled'
    };

    const alert = await this.alertController.create({
      header: 'Update Order Status',
      message: `Are you sure you want to change order ${order.orderNumber} status to ${newStatus}?`,
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Update',
          handler: () => {
            // Use OrderService to update status
            this.orderService.updateOrderStatus(order.id, newStatus as any);
            this.showToast(statusMessages[newStatus], 'success');
            this.closeOrderDetails();
          }
        }
      ]
    });
    await alert.present();
  }

  async printOrder(order: Order) {
    // Create a print-friendly version of the order
    const printContent = `
      <html>
        <head>
          <title>Order Receipt - ${order.orderNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 20px; }
            .order-details { margin-bottom: 20px; }
            .item { display: flex; justify-content: space-between; margin-bottom: 10px; }
            .total { font-weight: bold; margin-top: 10px; border-top: 1px solid #ccc; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Chakoto Milk Tea</h1>
            <h2>Order Receipt</h2>
            <p>Order #: ${order.orderNumber}</p>
            <p>Date: ${this.formatDate(order.date)}</p>
            <p>Status: ${order.status}</p>
          </div>
          
          <div class="order-details">
            <h3>Customer Information</h3>
            <p>Name: ${order.customerName || order.deliveryAddress.name}</p>
            <p>Email: ${order.customerEmail || 'N/A'}</p>
            <p>Phone: ${order.deliveryAddress.phone}</p>
            
            <h3>Delivery Address</h3>
            <p>${order.deliveryAddress.street}, ${order.deliveryAddress.barangay}, ${order.deliveryAddress.city}</p>
            ${order.deliveryAddress.notes ? `<p>Notes: ${order.deliveryAddress.notes}</p>` : ''}
            
            <h3>Order Items</h3>
            ${order.items.map(item => `
              <div class="item">
                <span>${item.name} x ${item.quantity}</span>
                <span>₱${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            `).join('')}
            
            <div class="total">
              <div class="item">
                <span>Subtotal:</span>
                <span>₱${order.subtotal.toFixed(2)}</span>
              </div>
              ${order.discount > 0 ? `
                <div class="item">
                  <span>Discount:</span>
                  <span>-₱${order.discount.toFixed(2)}</span>
                </div>
              ` : ''}
              <div class="item">
                <span>Delivery Fee:</span>
                <span>₱${order.deliveryFee.toFixed(2)}</span>
              </div>
              <div class="item total">
                <span>Total:</span>
                <span>₱${order.total.toFixed(2)}</span>
              </div>
            </div>
            
            <h3>Payment Method</h3>
            <p>${order.paymentMethod}</p>
          </div>
        </body>
      </html>
    `;
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      
      // Wait for the content to load before printing
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
      
      this.showToast('Preparing order receipt for printing...', 'primary');
    } else {
      this.showToast('Failed to open print window. Please check your browser settings.', 'danger');
    }
  }

  async notifyCustomer(order: Order) {
    const alert = await this.alertController.create({
      header: 'Notify Customer',
      inputs: [
        {
          name: 'message',
          type: 'textarea',
          placeholder: 'Enter message to customer',
          value: `Your order ${order.orderNumber} is ${order.status}. Thank you for ordering from Chakoto Milk Tea!`
        }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Send',
          handler: (data) => {
            // In a real app, this would send an actual notification
            // For demo purposes, we'll just show a success message
            console.log(`Notification sent to ${order.customerEmail}: ${data.message}`);
            this.showToast('Notification sent to customer', 'success');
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
  async logout() {
    const alert = await this.alertController.create({
      header: 'Logout',
      message: 'Are you sure you want to logout?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Logout',
          handler: () => {
            this.authService.logout();
          }
        }
      ]
    });
    await alert.present();
  }
}