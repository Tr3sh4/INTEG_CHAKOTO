// src/app/customer/home/home.page.ts
import { Component, OnInit, Injectable } from '@angular/core';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { ProfileService } from '../../services/profile.service';
import { AuthService } from '../../services/auth.service';
import { Observable, BehaviorSubject } from 'rxjs';

// Define Product interface directly in the component
export interface Product {
  id: number;
  name: string;
  image: string;
  description: string;
  price: number;
  category: string;
  rating: number;
  reviews: number;
  featured?: boolean;
  popular?: boolean;
  stock?: number;
}

// Create ProductsService directly in the component
@Injectable({
  providedIn: 'root'
})
export class ProductsService {
  private productsSubject = new BehaviorSubject<Product[]>([]);
  public products$: Observable<Product[]> = this.productsSubject.asObservable();
  
  constructor() {
    // Load products from localStorage on initialization
    this.loadProductsFromStorage();
  }
  
  // Get current products
  getProducts(): Product[] {
    return this.productsSubject.value;
  }
  
  // Load products from localStorage
  loadProductsFromStorage() {
    try {
      const productsData = localStorage.getItem('chakoto_products');
      if (productsData) {
        const products = JSON.parse(productsData);
        this.productsSubject.next(products);
      } else {
        // If no products in storage, initialize with default products
        this.initializeDefaultProducts();
      }
    } catch (error) {
      console.error('Error loading products from storage:', error);
      this.initializeDefaultProducts();
    }
  }
  
  // Save products to localStorage
  private saveProductsToStorage(products: Product[]) {
    try {
      localStorage.setItem('chakoto_products', JSON.stringify(products));
      this.productsSubject.next(products);
    } catch (error) {
      console.error('Error saving products to storage:', error);
    }
  }
  
  // Initialize with default products if none exist
  private initializeDefaultProducts() {
    const defaultProducts: Product[] = [
      // Milk Tea
      { id: 1, name: 'Taro Milk Tea', image: 'https://media.istockphoto.com/id/1482799784/photo/sweet-and-tasty-taro-milk-tea-on-the-table.jpg?s=612x612&w=0&k=20&c=dxB-OGWZnRYnR7SfgZ_7Omqr5TIW4sEnD24kHOCqzGg=', price: 75, category: 'Milk Tea', rating: 4.9, reviews: 312, featured: true, popular: true, description: 'Sweet purple taro blended with creamy milk' },
      { id: 2, name: 'Brown Sugar Milk Tea', image: 'https://media.istockphoto.com/id/1336841359/photo/brown-sugar-bubble-drink.jpg?s=612x612&w=0&k=20&c=DLDG3VitrO6H8KAH5_QnzLHcdtYepaNOjOFa_yFo6Ds=', price: 85, category: 'Milk Tea', rating: 4.9, reviews: 428, featured: true, popular: true, description: 'Rich brown sugar with fresh milk and pearls' },
      { id: 3, name: 'Matcha Milk Tea', image: 'https://media.istockphoto.com/id/1482799504/photo/fresh-delicate-green-milk-tea-on-the-table.jpg?s=612x612&w=0&k=20&c=bXyLCywmfi5z-Iz7yh2sKKdcY624gYeIenRS6pvgjt4=', price: 80, category: 'Milk Tea', rating: 4.7, reviews: 189, featured: true, popular: true, description: 'Premium Japanese matcha with fresh milk' },
      { id: 4, name: 'Classic Milk Tea', image: 'https://images.unsplash.com/photo-1558857563-b1d6fcf10c91?w=400', price: 65, category: 'Milk Tea', rating: 4.8, reviews: 234, popular: true, description: 'Traditional black tea with creamy milk' },
      { id: 5, name: 'Oreo Milk Tea', image: 'https://images.unsplash.com/photo-1578374173705-c08decccf3a5?w=400', price: 78, category: 'Milk Tea', rating: 4.8, reviews: 267, popular: true, description: 'Chocolatey milk tea with Oreo chunks' },
      { id: 6, name: 'Wintermelon Milk Tea', image: 'https://images.unsplash.com/photo-1525385444781-e7c50b0f2f0c?w=400', price: 70, category: 'Milk Tea', rating: 4.6, reviews: 156, description: 'Refreshing wintermelon flavor with milk' },
      { id: 7, name: 'Okinawa Milk Tea', image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=400', price: 78, category: 'Milk Tea', rating: 4.8, reviews: 198, description: 'Japanese Okinawa brown sugar specialty' },
      { id: 8, name: 'Thai Milk Tea', image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?w=400', price: 72, category: 'Milk Tea', rating: 4.7, reviews: 176, description: 'Authentic Thai tea with condensed milk' },

      // Tea
      { id: 9, name: 'Green Tea', image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400', price: 55, category: 'Tea', rating: 4.7, reviews: 145, featured: true, description: 'Fresh and healthy green tea leaves' },
      { id: 10, name: 'Jasmine Tea', image: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?w=400', price: 60, category: 'Tea', rating: 4.8, reviews: 221, featured: true, popular: true, description: 'Fragrant jasmine-infused green tea' },
      { id: 11, name: 'Chamomile Tea', image: 'https://images.unsplash.com/photo-1597318181196-85b4e7b6e85e?w=400', price: 58, category: 'Tea', rating: 4.6, reviews: 132, description: 'Calming herbal chamomile infusion' },
      { id: 12, name: 'Lemon Black Tea', image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400', price: 60, category: 'Tea', rating: 4.6, reviews: 198, description: 'Refreshing black tea with fresh lemon' },
      { id: 13, name: 'Peach Oolong Tea', image: 'https://images.unsplash.com/photo-1563822249366-3d0b398d6b1e?w=400', price: 65, category: 'Tea', rating: 4.7, reviews: 167, description: 'Sweet peach with premium oolong' },

      // Chocolate
      { id: 14, name: 'Hot Chocolate', image: 'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=400', price: 70, category: 'Chocolate', rating: 4.7, reviews: 176, featured: true, description: 'Rich and creamy hot chocolate' },
      { id: 15, name: 'Iced Chocolate', image: 'https://images.unsplash.com/photo-1560786406-078e8f0ec3e7?w=400', price: 75, category: 'Chocolate', rating: 4.8, reviews: 203, popular: true, description: 'Chilled chocolate perfection' },
      { id: 16, name: 'White Chocolate', image: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=400', price: 75, category: 'Chocolate', rating: 4.6, reviews: 134, description: 'Smooth white chocolate blended drink' },
      { id: 17, name: 'Cookies & Cream', image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400', price: 85, category: 'Chocolate', rating: 4.9, reviews: 345, featured: true, popular: true, description: 'Chocolate with crushed cookies' },

      // Coffee
      { id: 18, name: 'Cappuccino', image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?w=400', price: 75, category: 'Coffee', rating: 4.7, reviews: 187, featured: true, popular: true, description: 'Classic Italian espresso with foam' },
      { id: 19, name: 'Latte', image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400', price: 78, category: 'Coffee', rating: 4.8, reviews: 256, popular: true, description: 'Smooth espresso with steamed milk' },
      { id: 20, name: 'Caramel Macchiato', image: 'https://images.unsplash.com/photo-1599639957043-f3aa5c986398?w=400', price: 85, category: 'Coffee', rating: 4.8, reviews: 289, featured: true, description: 'Espresso with caramel and milk' },
      { id: 21, name: 'Iced Coffee', image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400', price: 65, category: 'Coffee', rating: 4.5, reviews: 123, description: 'Cold brewed coffee over ice' },
      { id: 22, name: 'Mocha Latte', image: 'https://images.unsplash.com/photo-1578374173705-c08decccf3a5?w=400', price: 80, category: 'Coffee', rating: 4.7, reviews: 201, description: 'Espresso with chocolate and milk' },

      // Snacks
      { id: 23, name: 'Mochi', image: 'https://images.unsplash.com/photo-1582716401301-b2407dc7563d?w=400', price: 45, category: 'Snacks', rating: 4.8, reviews: 234, featured: true, popular: true, description: 'Soft Japanese rice cake dessert' },
      { id: 24, name: 'Cheese Cake', image: 'https://images.unsplash.com/photo-1524351199678-941a58a3df50?w=400', price: 55, category: 'Snacks', rating: 4.9, reviews: 312, popular: true, description: 'Creamy New York style cheesecake' },
      { id: 25, name: 'Chicken Popcorn', image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400', price: 50, category: 'Snacks', rating: 4.6, reviews: 178, description: 'Crispy bite-sized chicken pieces' },
      { id: 26, name: 'French Fries', image: 'https://images.unsplash.com/photo-1582716401301-b2407dc7563d?w=400', price: 40, category: 'Snacks', rating: 4.5, reviews: 156, description: 'Golden crispy potato fries' },
      { id: 27, name: 'Takoyaki', image: 'https://images.unsplash.com/photo-1582716401301-b2407dc7563d?w=400', price: 58, category: 'Snacks', rating: 4.7, reviews: 189, featured: true, description: 'Japanese octopus balls' },
    ];
    
    this.saveProductsToStorage(defaultProducts);
  }
  
  // Add a new product
  addProduct(product: Omit<Product, 'id'>): Product {
    const currentProducts = this.getProducts();
    const newProduct: Product = {
      ...product,
      id: Math.max(...currentProducts.map(p => p.id), 0) + 1
    };
    
    const updatedProducts = [...currentProducts, newProduct];
    this.saveProductsToStorage(updatedProducts);
    
    return newProduct;
  }
  
  // Update an existing product
  updateProduct(id: number, updates: Partial<Product>): Product | null {
    const currentProducts = this.getProducts();
    const index = currentProducts.findIndex(p => p.id === id);
    
    if (index === -1) return null;
    
    const updatedProducts = [...currentProducts];
    updatedProducts[index] = { ...updatedProducts[index], ...updates };
    
    this.saveProductsToStorage(updatedProducts);
    
    return updatedProducts[index];
  }
  
  // Delete a product
  deleteProduct(id: number): boolean {
    const currentProducts = this.getProducts();
    const filteredProducts = currentProducts.filter(p => p.id !== id);
    
    if (filteredProducts.length === currentProducts.length) return false;
    
    this.saveProductsToStorage(filteredProducts);
    
    return true;
  }
  
  // Get a single product by ID
  getProductById(id: number): Product | null {
    const currentProducts = this.getProducts();
    return currentProducts.find(p => p.id === id) || null;
  }
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  providers: [ProductsService], // Add service to component's providers
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss']
})
export class HomePage implements OnInit {
  menuOpen = false;
  searchText = '';
  activeCategory = 'Milk Tea';
  cartCount = 0;
  
  // User data
  user$: Observable<any>;
  user: any;
  
  // Products from service
  products$: Observable<Product[]>;
  products: Product[] = [];
  
  // Product details modal
  selectedProduct: Product | null = null;
  showModal = false;
  
  // Customization options
  selectedSize: string = 'Small';
  selectedSugar: string = '100%';
  selectedToppings: {name: string, price: number}[] = [];
  quantity: number = 1;
  
  sugarLevels = ['0%', '25%', '50%', '75%', '100%', '125%'];
  
  availableToppings = [
    { name: 'Pearl', price: 15 },
    { name: 'Crystal', price: 15 },
    { name: 'Pudding', price: 20 },
    { name: 'Cream Cheese', price: 25 },
    { name: 'Oreo', price: 20 },
    { name: 'Nata de Coco', price: 15 },
    { name: 'Coffee Jelly', price: 20 },
    { name: 'Egg Pudding', price: 25 }
  ];

  constructor(
    private toastController: ToastController,
    private alertController: AlertController,
    private router: Router,
    private cartService: CartService,
    private profileService: ProfileService,
    private authService: AuthService,
    private productsService: ProductsService
  ) {
    // Initialize user observable
    this.user$ = this.authService.currentUser$;
    
    // Initialize products observable
    this.products$ = this.productsService.products$;
    
    // Subscribe to cart changes to update cart count
    this.cartService.cartItems$.subscribe(items => {
      this.cartCount = this.cartService.getCartCount();
    });
  }

  ngOnInit() {
    // Subscribe to user data
    this.user$.subscribe(user => {
      this.user = user;
      if (user) {
        // Load user-specific profile data
        this.profileService.loadUserDataFromStorage(user.id);
      }
    });
    
    // Subscribe to products data
    this.products$.subscribe((products: Product[]) => {
      this.products = products;
    });
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  setCategory(category: string) {
    this.activeCategory = category;
  }

  getFilteredFeatured() {
    // If "All" category is selected, show all featured products
    if (this.activeCategory === 'All') {
      return this.products.filter(p =>
        p.featured &&
        p.name.toLowerCase().includes(this.searchText.toLowerCase())
      );
    }
    
    // Otherwise, filter by selected category
    return this.products.filter(p =>
      p.featured &&
      p.category === this.activeCategory &&
      p.name.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  getFilteredPopular() {
    // If "All" category is selected, show all popular products
    if (this.activeCategory === 'All') {
      return this.products.filter(p =>
        p.popular &&
        p.name.toLowerCase().includes(this.searchText.toLowerCase())
      );
    }
    
    // Otherwise, filter by selected category
    return this.products.filter(p =>
      p.popular &&
      p.category === this.activeCategory &&
      p.name.toLowerCase().includes(this.searchText.toLowerCase())
    );
  }

  viewProductDetails(productId: number) {
    this.selectedProduct = this.productsService.getProductById(productId);
    if (this.selectedProduct) {
      this.showModal = true;
    }
  }

  // Method to handle add button click in product cards
  openProductDetails(productId: number, event: Event) {
    event.stopPropagation(); // Prevent any parent click events
    this.viewProductDetails(productId);
  }

  async addToCart(event: Event, product: Product) {
    // Prevent any parent click events
    event.stopPropagation();
    
    // Check if user is logged in
    if (!this.authService.isLoggedIn) {
      const alert = await this.alertController.create({
        header: 'Login Required',
        message: 'Please login to add items to your cart',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel'
          },
          {
            text: 'Login',
            handler: () => {
              this.router.navigate(['/login']);
            }
          }
        ]
      });
      await alert.present();
      return;
    }
    
    // Open product details modal instead of adding directly
    this.viewProductDetails(product.id);
  }

  // Product customization methods
  selectSize(size: string) {
    this.selectedSize = size;
  }

  selectSugar(level: string) {
    this.selectedSugar = level;
  }

  toggleTopping(topping: {name: string, price: number}) {
    const index = this.selectedToppings.findIndex(t => t.name === topping.name);
    if (index > -1) {
      this.selectedToppings.splice(index, 1);
    } else {
      this.selectedToppings.push(topping);
    }
  }

  isToppingSelected(toppingName: string): boolean {
    return this.selectedToppings.some(t => t.name === toppingName);
  }

  increaseQuantity() {
    this.quantity++;
  }

  decreaseQuantity() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  calculateTotalPrice(): number {
    if (!this.selectedProduct) return 0;
    
    let basePrice = this.selectedProduct.price;
    
    // Add size price
    const sizePrice = this.selectedSize === 'Medium' ? 15 : this.selectedSize === 'Large' ? 25 : 0;
    
    // Add toppings price
    const toppingsPrice = this.selectedToppings.reduce((sum, topping) => sum + topping.price, 0);
    
    // Calculate total
    return (basePrice + sizePrice + toppingsPrice) * this.quantity;
  }

  resetCustomization() {
    this.selectedSize = 'Small';
    this.selectedSugar = '100%';
    this.selectedToppings = [];
    this.quantity = 1;
  }

  closeModal() {
    this.showModal = false;
    setTimeout(() => {
      this.selectedProduct = null;
      this.resetCustomization();
    }, 300);
  }

  async addToCartFromModal(product: Product) {
    // Check if user is logged in
    if (!this.authService.isLoggedIn) {
      const alert = await this.alertController.create({
        header: 'Login Required',
        message: 'Please login to add items to your cart',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel'
          },
          {
            text: 'Login',
            handler: () => {
              this.router.navigate(['/login']);
            }
          }
        ]
      });
      await alert.present();
      return;
    }
    
    try {
      // Add to cart using service with customization options
      this.cartService.addToCart(
        product, 
        this.quantity, 
        this.selectedSize, 
        this.selectedSugar, 
        this.selectedToppings
      );
      
      // Build customization summary
      const toppingsList = this.selectedToppings.length > 0 
        ? this.selectedToppings.map(t => t.name).join(', ')
        : 'No toppings';
      
      // Show toast notification
      const toast = await this.toastController.create({
        message: `${product.name} (${this.selectedSize}, ${this.selectedSugar} sugar, ${toppingsList}) x${this.quantity} added to cart!`,
        duration: 2500,
        position: 'top',
        color: 'success',
        cssClass: 'added-toast'
      });
      toast.present();
      
      // Close the modal
      this.closeModal();
    } catch (error: any) {
      const toast = await this.toastController.create({
        message: error.message || 'Failed to add to cart',
        duration: 1500,
        position: 'top',
        color: 'danger'
      });
      toast.present();
    }
  }

  async navigateToCart() {
    if (this.authService.isLoggedIn) {
      this.router.navigate(['/cart']);
    } else {
      const alert = await this.alertController.create({
        header: 'Login Required',
        message: 'Please login to view your cart',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel'
          },
          {
            text: 'Login',
            handler: () => {
              this.router.navigate(['/login']);
            }
          }
        ]
      });
      await alert.present();
    }
  }

  async navigateToProfile() {
    if (this.authService.isLoggedIn) {
      this.router.navigate(['/profile']);
    } else {
      const alert = await this.alertController.create({
        header: 'Login Required',
        message: 'Please login to view your profile',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel'
          },
          {
            text: 'Login',
            handler: () => {
              this.router.navigate(['/login']);
            }
          }
        ]
      });
      await alert.present();
    }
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

  async showToast(message: string, color: string) {
    const toast = await this.toastController.create({
      message: message,
      duration: 2500,
      position: 'top',
      color: color
    });
    toast.present();
  }
}