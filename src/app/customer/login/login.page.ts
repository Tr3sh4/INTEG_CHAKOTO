import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController, LoadingController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

interface User {
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class LoginPage implements OnInit {
  user: User = {
    email: '',
    password: ''
  };
  showPassword: boolean = false;
  isSubmitting: boolean = false;
  rememberMe: boolean = false;
  productToAdd: any = null;

  constructor(
    private router: Router,
    private toastController: ToastController,
    private loadingController: LoadingController,
    private alertController: AlertController,
    private authService: AuthService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    // Check if there's a product to add after login
    const productData = localStorage.getItem('productToAdd');
    if (productData) {
      this.productToAdd = JSON.parse(productData);
    }
  }

  // Check if form is valid
  get isFormValid(): boolean {
    return this.user.email.trim() !== '' && 
           this.user.password.trim() !== '' && 
           !this.isSubmitting;
  }

  async onLogin() {
    // Validation
    if (!this.user.email || !this.user.password) {
      this.showToast('Please fill in all fields', 'warning');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.user.email)) {
      this.showToast('Please enter a valid email address', 'warning');
      return;
    }

    this.isSubmitting = true;

    const loading = await this.loadingController.create({
      message: 'Signing in...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      // Use the authentication service
      const result = await this.authService.login(this.user.email, this.user.password);
      
      await loading.dismiss();
      
      if (result.success) {
        this.showToast(result.message, 'success');
        
        // Check if user is an admin and redirect accordingly
        if (result.user && result.user.role === 'Admin') {
          this.router.navigate(['/admin/products']);
          this.isSubmitting = false;
          return;
        }
        
        // Check if there's a product to add after login
        if (this.productToAdd) {
          // Add the product to cart
          try {
            if (this.productToAdd.product) {
              // It's a customized product from modal
              this.cartService.addToCart(
                this.productToAdd.product,
                this.productToAdd.quantity,
                this.productToAdd.size,
                this.productToAdd.sugar,
                this.productToAdd.toppings
              );
              
              // Show success toast
              const toppingsList = this.productToAdd.toppings.length > 0 
                ? this.productToAdd.toppings.map((t: any) => t.name).join(', ')
                : 'No toppings';
              
              this.showToast(
                `${this.productToAdd.product.name} (${this.productToAdd.size}, ${this.productToAdd.sugar} sugar, ${toppingsList}) x${this.productToAdd.quantity} added to cart!`,
                'success'
              );
            } else {
              // It's a simple product from card
              this.cartService.addToCart(this.productToAdd);
              this.showToast(`${this.productToAdd.name} added to cart!`, 'success');
            }
            
            // Clear stored product
            localStorage.removeItem('productToAdd');
            
            // Navigate to cart to show the added item
            this.router.navigate(['/cart']);
          } catch (error: any) {
            this.showToast(error.message || 'Failed to add to cart', 'danger');
            this.router.navigate(['/home']);
          }
        } else {
          // Navigate to home without opening the menu
          this.router.navigate(['/home'], { 
            state: { 
              menuClosed: true  // Custom state to indicate menu should be closed
            } 
          });
        }
      } else {
        this.showToast(result.message, 'danger');
        
        // If no account exists, prompt to sign up
        if (result.message.includes('No account found')) {
          const alert = await this.alertController.create({
            header: 'Account Not Found',
            message: 'Would you like to create a new account?',
            buttons: [
              {
                text: 'Cancel',
                role: 'cancel'
              },
              {
                text: 'Sign Up',
                handler: () => {
                  this.router.navigate(['/signup']);
                }
              }
            ]
          });
          await alert.present();
        }
      }
      
      this.isSubmitting = false;
    } catch (error) {
      await loading.dismiss();
      this.showToast('An error occurred during login', 'danger');
      console.error('Login error:', error);
      this.isSubmitting = false;
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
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

  navigateToSignup() {
    this.router.navigate(['/signup']);
  }

  continueAsGuest() {
    // Clear user info
    this.user = { email: '', password: '' };
    
    // Optional: Set a guest flag in a service or localStorage
    localStorage.setItem('guest', 'true');

    // Navigate to home or products page
    this.router.navigate(['/home']);

    // Optional: Show a toast
    this.showToast('Continuing as Guest', 'success');
  }
}