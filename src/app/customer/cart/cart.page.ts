// src/app/pages/cart/cart.page.ts
import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../../services/cart.service';
import { OrderService, Order } from '../../services/order.service';
import { ProfileService, Address } from '../../services/profile.service';
import { AuthService } from '../../services/auth.service'; // Add this import

interface DeliveryAddress {
  name: string;
  phone: string;
  street: string;
  barangay: string;
  city: string;
  province: string;
  postalCode: string;
  notes: string;
}

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './cart.page.html',
  styleUrls: ['./cart.page.scss']
})
export class CartPage implements OnInit {
  menuOpen = false;
  showCheckoutModal = false;
  checkoutStep = 1;
  
  cartItems: CartItem[] = [];
  defaultAddress: Address | null = null;

  deliveryAddress: DeliveryAddress = {
    name: '',
    phone: '',
    street: '',
    barangay: '',
    city: '',
    province: '',
    postalCode: '',
    notes: ''
  };

  selectedPaymentMethod = '';
  paymentMethods = [
    { id: 'cod', name: 'Cash on Delivery', icon: 'cash-outline', description: 'Pay when you receive' }
  ];

  deliveryOptions = [
    { id: 'standard', name: 'Standard Delivery', time: '30-45 mins', fee: 50 },
    { id: 'express', name: 'Express Delivery', time: '15-20 mins', fee: 80 },
    { id: 'scheduled', name: 'Scheduled Delivery', time: 'Choose time', fee: 50 }
  ];

  selectedDeliveryOption = 'standard';
  scheduledTime = '';

  deliveryFee = 50;
  promoCode = '';
  appliedPromo: { code: string; discount: number } | null = null;

  isProcessingOrder = false;
  orderPlaced = false;
  orderNumber = '';

  constructor(
    private toastController: ToastController,
    private alertController: AlertController,
    private cartService: CartService,
    private orderService: OrderService,
    private profileService: ProfileService,
    private authService: AuthService, // Add this line
    public router: Router
  ) {}

  ngOnInit() {
    this.cartService.cartItems$.subscribe(items => {
      this.cartItems = items;
    });
    
    // Subscribe to addresses from ProfileService to get the default address
    this.profileService.addresses$.subscribe(addresses => {
      // Find and set the default address
      this.defaultAddress = addresses.find(addr => addr.isDefault) || null;
    });
  }

  getToppingsString(item: CartItem): string {
    if (!item.toppings || item.toppings.length === 0) {
      return '';
    }
    return item.toppings.map(t => t.name).join(', ');
  }

  hasToppings(item: CartItem): boolean {
    return !!(item.toppings && item.toppings.length > 0);
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  getSubtotal(): number {
    return this.cartService.getSubtotal();
  }

  getDiscount(): number {
    if (this.appliedPromo) {
      return this.getSubtotal() * (this.appliedPromo.discount / 100);
    }
    return 0;
  }

  getDeliveryFee(): number {
    const option = this.deliveryOptions.find(opt => opt.id === this.selectedDeliveryOption);
    return option ? option.fee : 50;
  }

  getTotal(): number {
    return this.getSubtotal() - this.getDiscount() + this.getDeliveryFee();
  }

  getCartCount(): number {
    return this.cartService.getCartCount();
  }

  increaseQuantity(item: CartItem) {
    this.cartService.updateQuantity(item, item.quantity + 1);
  }

  async decreaseQuantity(item: CartItem) {
    if (item.quantity > 1) {
      this.cartService.updateQuantity(item, item.quantity - 1);
    } else {
      await this.removeItem(item);
    }
  }

  async removeItem(item: CartItem) {
    const alert = await this.alertController.create({
      header: 'Remove Item',
      message: `Remove ${item.name} from cart?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Remove',
          role: 'confirm',
          handler: () => {
            this.cartService.removeItem(item);
            this.showToast(`${item.name} removed from cart`, 'warning');
          }
        }
      ]
    });

    await alert.present();
  }

  async applyPromoCode() {
    const validPromos = [
      { code: 'SAVE10', discount: 10 },
      { code: 'SAVE20', discount: 20 },
      { code: 'WELCOME15', discount: 15 }
    ];

    const promo = validPromos.find(p => p.code === this.promoCode.toUpperCase());

    if (promo) {
      this.appliedPromo = promo;
      this.showToast(`Promo code applied! ${promo.discount}% discount`, 'success');
    } else {
      this.showToast('Invalid promo code', 'danger');
    }
  }

  removePromo() {
    this.appliedPromo = null;
    this.promoCode = '';
    this.showToast('Promo code removed', 'warning');
  }

  async clearCart() {
    const alert = await this.alertController.create({
      header: 'Clear Cart',
      message: 'Are you sure you want to remove all items from your cart?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Clear All',
          role: 'confirm',
          handler: () => {
            this.cartService.clearCart();
            this.appliedPromo = null;
            this.promoCode = '';
            this.showToast('Cart cleared', 'warning');
          }
        }
      ]
    });

    await alert.present();
  }

  openCheckout() {
    if (this.cartItems.length === 0) {
      this.showToast('Your cart is empty', 'warning');
      return;
    }
    
    this.showCheckoutModal = true;
    this.checkoutStep = 1;
    
    // Reset delivery address form
    this.deliveryAddress = {
      name: '',
      phone: '',
      street: '',
      barangay: '',
      city: '',
      province: '',
      postalCode: '',
      notes: ''
    };
  }

  closeCheckout() {
    this.showCheckoutModal = false;
    this.checkoutStep = 1;
  }

  // Use default address to auto-fill the form
  useDefaultAddress() {
    if (this.defaultAddress) {
      this.deliveryAddress = {
        name: this.defaultAddress.recipientName,
        phone: this.defaultAddress.phoneNumber,
        street: this.defaultAddress.street,
        barangay: this.defaultAddress.barangay,
        city: this.defaultAddress.city,
        province: this.defaultAddress.province,
        postalCode: this.defaultAddress.postalCode,
        notes: this.defaultAddress.landmark || ''
      };
      this.showToast('Default address applied', 'success');
    } else {
      this.showToast('No default address found', 'warning');
    }
  }

  selectDeliveryOption(optionId: string) {
    this.selectedDeliveryOption = optionId;
  }

  selectPaymentMethod(methodId: string) {
    this.selectedPaymentMethod = methodId;
  }

  nextStep() {
    if (this.checkoutStep === 1) {
      // Validate delivery address
      if (!this.deliveryAddress.name || !this.deliveryAddress.phone || 
          !this.deliveryAddress.street || !this.deliveryAddress.barangay ||
          !this.deliveryAddress.city || !this.deliveryAddress.province ||
          !this.deliveryAddress.postalCode) {
        this.showToast('Please fill in all required fields', 'warning');
        return;
      }
    }
    
    if (this.checkoutStep === 2) {
      if (!this.selectedPaymentMethod) {
        this.showToast('Please select a payment method', 'warning');
        return;
      }
    }

    if (this.checkoutStep < 3) {
      this.checkoutStep++;
    }
  }

  previousStep() {
    if (this.checkoutStep > 1) {
      this.checkoutStep--;
    }
  }

  async confirmOrder() {
    this.isProcessingOrder = true;

    setTimeout(() => {
      const orderNumber = 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();
      
      const orderItems = this.cartItems.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        image: item.image,
        size: item.size,
        sugar: item.sugar,
        toppings: item.toppings
      }));
      
      const newOrder: Order = {
        id: Date.now().toString(),
        orderNumber: orderNumber,
        date: new Date().toISOString(),
        status: 'pending',
        items: orderItems,
        subtotal: this.getSubtotal(),
        discount: this.getDiscount(),
        deliveryFee: this.getDeliveryFee(),
        total: this.getTotal(),
        deliveryAddress: {
          name: this.deliveryAddress.name,
          phone: this.deliveryAddress.phone,
          street: this.deliveryAddress.street,
          barangay: this.deliveryAddress.barangay,
          city: this.deliveryAddress.city,
          notes: this.deliveryAddress.notes
        },
        paymentMethod: this.getPaymentMethodDetails()?.name || 'Unknown',
        estimatedTime: this.getDeliveryOptionDetails()?.time,
        promoCode: this.appliedPromo?.code,
        // Add customer information to connect with admin side
        customerName: this.authService.currentUserValue?.name || 'Guest',
        customerEmail: this.authService.currentUserValue?.email || 'guest@example.com'
      };
      
      // Use OrderService to add order, which will sync with both customer and admin views
      this.orderService.addOrder(newOrder);
      
      this.orderNumber = orderNumber;
      this.isProcessingOrder = false;
      this.orderPlaced = true;
      
      setTimeout(() => {
        this.cartService.clearCart();
        this.appliedPromo = null;
        this.promoCode = '';
        this.closeCheckout();
        this.orderPlaced = false;
        this.showToast('Order placed successfully!', 'success');
        this.router.navigate(['/orders']);
      }, 3000);
    }, 2000);
  }

  getDeliveryOptionDetails() {
    return this.deliveryOptions.find(opt => opt.id === this.selectedDeliveryOption);
  }

  getPaymentMethodDetails() {
    return this.paymentMethods.find(method => method.id === this.selectedPaymentMethod);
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