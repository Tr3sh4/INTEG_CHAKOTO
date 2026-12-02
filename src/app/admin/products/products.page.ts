import { Component, OnInit, Injectable } from '@angular/core';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable, BehaviorSubject } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { User } from '../../services/auth.service';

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
      { id: 1, name: 'Taro Milk Tea', image: 'assets/products/taro_milktea.jpg', price: 75, category: 'Milk Tea', rating: 4.9, reviews: 312, featured: true, popular: true, description: 'Sweet purple taro blended with creamy milk' },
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
  selector: 'app-products',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  providers: [ProductsService], // Add service to component's providers
  templateUrl: './products.page.html',
  styleUrls: ['./products.page.scss']
})
export class ProductsPage implements OnInit {
  menuOpen = false;
  searchText = '';
  filterCategory = 'All';
  viewMode = 'grid'; // 'grid' or 'list'
  showModal = false;
  editingProduct: Product | null = null;
  currentPage = 'products'; // Track current page for active link

  formData = {
    name: '',
    image: '',
    price: 0,
    category: 'Milk Tea',
    rating: 5,
    reviews: 0,
    featured: false,
    popular: false,
    description: '',
    stock: 0
  };

  categories = ['All', 'Milk Tea', 'Tea', 'Chocolate', 'Coffee', 'Snacks'];

  // Products from service
  products$: Observable<Product[]>;
  products: Product[] = [];
  
  // Current user from auth service
  currentUser: User | null = null;

  constructor(
    private alertController: AlertController,
    private toastController: ToastController,
    private productsService: ProductsService,
    private authService: AuthService
  ) {
    // Initialize products observable
    this.products$ = this.productsService.products$;
  }

  ngOnInit() {
    // Set current page based on navigation
    this.currentPage = 'products';
    
    // Get current user from auth service
    this.currentUser = this.authService.currentUserValue;
    
    // Subscribe to products data
    this.products$.subscribe((products: Product[]) => {
      this.products = products;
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

  setCategory(category: string) {
    this.filterCategory = category;
  }

  getFilteredProducts(): Product[] {
    return this.products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
                           p.description.toLowerCase().includes(this.searchText.toLowerCase());
      const matchesCategory = this.filterCategory === 'All' || p.category === this.filterCategory;
      return matchesSearch && matchesCategory;
    });
  }

  toggleViewMode() {
    this.viewMode = this.viewMode === 'grid' ? 'list' : 'grid';
  }

  openAddModal() {
    this.editingProduct = null;
    this.formData = {
      name: '',
      image: '',
      price: 0,
      category: 'Milk Tea',
      rating: 5,
      reviews: 0,
      featured: false,
      popular: false,
      description: '',
      stock: 0
    };
    this.showModal = true;
  }

  openEditModal(product: Product) {
    this.editingProduct = product;
    this.formData = {
      name: product.name,
      image: product.image,
      price: product.price,
      category: product.category,
      rating: product.rating,
      reviews: product.reviews,
      featured: !!product.featured, // convert undefined to false
      popular: !!product.popular,   // convert undefined to false
      description: product.description,
      stock: product.stock || 0
    };
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingProduct = null;
  }

  async handleSubmit() {
    if (!this.formData.name || !this.formData.image || !this.formData.description) {
      const toast = await this.toastController.create({
        message: 'Please fill in all required fields',
        duration: 2000,
        color: 'danger',
        position: 'top'
      });
      toast.present();
      return;
    }

    if (this.editingProduct) {
      // Update existing product using service
      this.productsService.updateProduct(this.editingProduct.id, this.formData);
      
      const toast = await this.toastController.create({
        message: 'Product updated successfully!',
        duration: 2000,
        color: 'success',
        position: 'top'
      });
      toast.present();
    } else {
      // Add new product using service
      this.productsService.addProduct(this.formData);
      
      const toast = await this.toastController.create({
        message: 'Product added successfully!',
        duration: 2000,
        color: 'success',
        position: 'top'
      });
      toast.present();
    }
    
    this.closeModal();
  }

  async deleteProduct(product: Product) {
    const alert = await this.alertController.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete "${product.name}"?`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            // Delete product using service
            this.productsService.deleteProduct(product.id);
            this.presentToast('Product deleted successfully', 'danger');
          }
        }
      ]
    });

    await alert.present();
  }

  async presentToast(message: string, color: string = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      color,
      position: 'top'
    });
    toast.present();
  }
  
  // Logout method
  logout() {
    this.authService.logout();
  }
}