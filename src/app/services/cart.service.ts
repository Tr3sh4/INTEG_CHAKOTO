// src/app/services/cart.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  image: string;
  description: string;
  price: number;
  category: string;
  quantity: number;
  size: string;
  sugar: string;
  toppings: {name: string, price: number}[];
  basePrice: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems = new BehaviorSubject<CartItem[]>([]);
  cartItems$ = this.cartItems.asObservable();

  constructor(private authService: AuthService) {
    this.loadCartFromStorage();
  }

  getCartItems(): CartItem[] {
    return this.cartItems.value;
  }

  loadCartFromStorage() {
    try {
      const userId = this.authService.currentUserValue?.id;
      if (!userId) {
        this.cartItems.next([]);
        return;
      }
      
      const cartData = localStorage.getItem(`chakoto_cart_${userId}`);
      if (cartData) {
        const items = JSON.parse(cartData);
        this.cartItems.next(items);
      } else {
        this.cartItems.next([]);
      }
    } catch (error) {
      console.error('Error loading cart from storage:', error);
      this.cartItems.next([]);
    }
  }

  saveCartToStorage() {
    try {
      const userId = this.authService.currentUserValue?.id;
      if (!userId) return;
      
      const items = this.getCartItems();
      localStorage.setItem(`chakoto_cart_${userId}`, JSON.stringify(items));
    } catch (error) {
      console.error('Error saving cart to storage:', error);
    }
  }

  addToCart(product: any, quantity: number = 1, size: string = 'Small', sugar: string = '100%', toppings: {name: string, price: number}[] = []) {
    // Check if user is logged in
    if (!this.authService.isLoggedIn) {
      throw new Error('Please login to add items to cart');
    }
    
    const currentItems = this.getCartItems();
    
    let additionalPrice = 0;
    if (size === 'Medium') additionalPrice += 15;
    if (size === 'Large') additionalPrice += 25;
    additionalPrice += toppings.reduce((sum, topping) => sum + topping.price, 0);
    
    const existingItemIndex = currentItems.findIndex(item => 
      item.productId === product.id && 
      item.size === size && 
      item.sugar === sugar && 
      JSON.stringify(item.toppings) === JSON.stringify(toppings)
    );
    
    if (existingItemIndex > -1) {
      currentItems[existingItemIndex].quantity += quantity;
    } else {
      const newItem: CartItem = {
        id: Date.now(),
        productId: product.id,
        name: product.name,
        image: product.image,
        description: product.description,
        price: product.price + additionalPrice,
        category: product.category,
        quantity: quantity,
        size: size,
        sugar: sugar,
        toppings: toppings,
        basePrice: product.price
      };
      currentItems.push(newItem);
    }
    
    this.cartItems.next([...currentItems]);
    this.saveCartToStorage();
  }

  updateQuantity(item: CartItem, newQuantity: number) {
    const currentItems = this.getCartItems();
    const itemIndex = currentItems.findIndex(i => 
      i.id === item.id && 
      i.size === item.size && 
      i.sugar === item.sugar && 
      JSON.stringify(i.toppings) === JSON.stringify(item.toppings)
    );
    
    if (itemIndex > -1) {
      if (newQuantity <= 0) {
        currentItems.splice(itemIndex, 1);
      } else {
        currentItems[itemIndex].quantity = newQuantity;
      }
      this.cartItems.next([...currentItems]);
      this.saveCartToStorage();
    }
  }

  removeItem(item: CartItem) {
    const currentItems = this.getCartItems();
    const filteredItems = currentItems.filter(i => 
      !(i.id === item.id && 
        i.size === item.size && 
        i.sugar === item.sugar && 
        JSON.stringify(i.toppings) === JSON.stringify(item.toppings))
    );
    this.cartItems.next([...filteredItems]);
    this.saveCartToStorage();
  }

  clearCart() {
    this.cartItems.next([]);
    this.saveCartToStorage();
  }

  getCartCount(): number {
    return this.getCartItems().reduce((sum, item) => sum + item.quantity, 0);
  }

  getSubtotal(): number {
    return this.getCartItems().reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }
}