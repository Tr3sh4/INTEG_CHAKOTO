import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController, LoadingController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';

interface User {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone?: string;
  birthday?: string;
  gender?: string;
}

@Component({
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class SignupPage implements OnInit {
  user: User = {
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    birthday: '',
    gender: ''
  };
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;
  isSubmitting: boolean = false;
  agreedToTerms: boolean = false;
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
    // Check if there's a product to add after signup
    const productData = localStorage.getItem('productToAdd');
    if (productData) {
      this.productToAdd = JSON.parse(productData);
    }
  }

  // Check if form is valid
  get isFormValid(): boolean {
    return this.user.name.trim() !== '' && 
           this.user.email.trim() !== '' && 
           this.user.password.trim() !== '' && 
           this.user.confirmPassword.trim() !== '' && 
           this.agreedToTerms &&
           !this.isSubmitting;
  }

  async onSignup() {
    // Validation
    if (!this.user.name || !this.user.email || !this.user.password || !this.user.confirmPassword) {
      this.showToast('Please fill in all required fields', 'warning');
      return;
    }

    // Check if terms are agreed
    if (!this.agreedToTerms) {
      this.showToast('Please agree to the terms and conditions', 'warning');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.user.email)) {
      this.showToast('Please enter a valid email address', 'warning');
      return;
    }

    // Password validation
    if (this.user.password.length < 6) {
      this.showToast('Password must be at least 6 characters', 'warning');
      return;
    }

    // Password confirmation
    if (this.user.password !== this.user.confirmPassword) {
      this.showToast('Passwords do not match', 'warning');
      return;
    }

    this.isSubmitting = true;

    const loading = await this.loadingController.create({
      message: 'Creating account...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      // Use authentication service
      const result = await this.authService.signup(this.user);
      
      await loading.dismiss();
      
      if (result.success) {
        this.showToast(result.message, 'success');
        
        // Check if there's a product to add after signup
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
            
            // Clear the stored product
            localStorage.removeItem('productToAdd');
            
            // Navigate to cart to show the added item
            this.router.navigate(['/cart']);
          } catch (error: any) {
            this.showToast(error.message || 'Failed to add to cart', 'danger');
            this.router.navigate(['/home']);
          }
        } else {
          // Navigate to home if no product to add
          this.router.navigate(['/home']);
        }
      } else {
        this.showToast(result.message, 'danger');
      }
      
      this.isSubmitting = false;
    } catch (error) {
      await loading.dismiss();
      this.showToast('An error occurred during signup', 'danger');
      console.error('Signup error:', error);
      this.isSubmitting = false;
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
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

  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}