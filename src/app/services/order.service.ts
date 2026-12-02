import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  image: string;
  size?: string;
  sugar?: string;
  toppings?: {name: string, price: number}[];
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  deliveryAddress: {
    name: string;
    phone: string;
    street: string;
    barangay: string;
    city: string;
    notes?: string;
  };
  paymentMethod: string;
  estimatedTime?: string;
  promoCode?: string;
  customerEmail?: string;
  customerName?: string;
}

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private orders = new BehaviorSubject<Order[]>([]);
  orders$ = this.orders.asObservable();
  
  // Add a separate subject for all orders (admin view)
  private allOrders = new BehaviorSubject<Order[]>([]);
  allOrders$ = this.allOrders.asObservable();

  constructor(private authService: AuthService) {
    this.loadOrdersFromStorage();
    this.loadAllOrdersFromStorage();
  }

  getOrders(): Order[] {
    // For customers, return only their orders
    const currentUser = this.authService.currentUserValue;
    if (!currentUser) return [];
    
    return this.orders.value.filter(order => 
      order.customerEmail === currentUser.email
    );
  }

  getAllOrders(): Order[] {
    // For admins, return all orders
    return this.allOrders.value;
  }

  loadOrdersFromStorage() {
    try {
      const userId = this.authService.currentUserValue?.id;
      if (!userId) {
        this.orders.next([]);
        return;
      }
      
      const ordersData = localStorage.getItem(`chakoto_orders_${userId}`);
      if (ordersData) {
        const orders = JSON.parse(ordersData);
        this.orders.next(orders);
        console.log('Orders loaded from storage:', orders);
      } else {
        this.orders.next([]);
      }
    } catch (error) {
      console.error('Error loading orders from storage:', error);
      this.orders.next([]);
    }
  }

  loadAllOrdersFromStorage() {
    try {
      const allOrdersData = localStorage.getItem('chakoto_all_orders');
      if (allOrdersData) {
        const allOrders = JSON.parse(allOrdersData);
        this.allOrders.next(allOrders);
        console.log('All orders loaded from storage:', allOrders);
      } else {
        this.allOrders.next([]);
      }
    } catch (error) {
      console.error('Error loading all orders from storage:', error);
      this.allOrders.next([]);
    }
  }

  saveOrdersToStorage() {
    try {
      const userId = this.authService.currentUserValue?.id;
      if (!userId) return;
      
      const orders = this.getOrders();
      localStorage.setItem(`chakoto_orders_${userId}`, JSON.stringify(orders));
      console.log('Orders saved to storage:', orders);
    } catch (error) {
      console.error('Error saving orders to storage:', error);
    }
  }

  saveAllOrdersToStorage() {
    try {
      const allOrders = this.getAllOrders();
      localStorage.setItem('chakoto_all_orders', JSON.stringify(allOrders));
      console.log('All orders saved to storage:', allOrders);
    } catch (error) {
      console.error('Error saving all orders to storage:', error);
    }
  }

  addOrder(order: Order) {
    // Add to all orders
    const currentAllOrders = this.getAllOrders();
    currentAllOrders.unshift(order);
    this.allOrders.next([...currentAllOrders]);
    this.saveAllOrdersToStorage();
    
    // Also add to customer's orders if they match
    const currentUser = this.authService.currentUserValue;
    if (currentUser && order.customerEmail === currentUser.email) {
      const currentOrders = this.getOrders();
      currentOrders.unshift(order);
      this.orders.next([...currentOrders]);
      this.saveOrdersToStorage();
    }
    
    return order;
  }

  updateOrderStatus(orderId: string, status: Order['status']) {
    // Update in all orders
    const currentAllOrders = this.getAllOrders();
    const orderIndex = currentAllOrders.findIndex(order => order.id === orderId);
    
    if (orderIndex > -1) {
      currentAllOrders[orderIndex].status = status;
      this.allOrders.next([...currentAllOrders]);
      this.saveAllOrdersToStorage();
      
      // Also update in customer's orders if they match
      const currentUser = this.authService.currentUserValue;
      if (currentUser && currentAllOrders[orderIndex].customerEmail === currentUser.email) {
        const currentOrders = this.getOrders();
        const customerOrderIndex = currentOrders.findIndex(order => order.id === orderId);
        
        if (customerOrderIndex > -1) {
          currentOrders[customerOrderIndex].status = status;
          this.orders.next([...currentOrders]);
          this.saveOrdersToStorage();
        }
      }
      
      return currentAllOrders[orderIndex];
    }
    return null;
  }
  
  // Method to get order by ID
  getOrderById(orderId: string): Order | null {
    const allOrders = this.getAllOrders();
    return allOrders.find(order => order.id === orderId) || null;
  }
}