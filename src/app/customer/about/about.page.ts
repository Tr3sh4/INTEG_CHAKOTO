import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService } from '../../services/profile.service';
import { AuthService } from '../../services/auth.service';
import { Observable } from 'rxjs';

interface ProductCategory {
  name: string;
  description: string;
  icon: string;
  color: string;
  featured: boolean;
  productCount: number;
}

interface ProductFeature {
  title: string;
  description: string;
  icon: string;
}

interface Ingredient {
  name: string;
  description: string;
  icon: string;
  origin: string;
}

interface ProductProcess {
  step: number;
  title: string;
  description: string;
  icon: string;
  duration: string;
}

interface ProductHighlight {
  name: string;
  category: string;
  description: string;
  image: string;
  rating: number;
  reviews: number;
  bestseller: boolean;
}

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './about.page.html',
  styleUrls: ['./about.page.scss']
})
export class AboutPage implements OnInit {
  menuOpen = false;
  
  // User data
  user$: Observable<any>;
  user: any;

  // Product Categories with more detail
  productCategories: ProductCategory[] = [
    {
      name: 'Milk Tea',
      description: 'Our signature milk teas crafted with premium tea leaves and fresh milk',
      icon: 'cafe-outline',
      color: '#8B4513',
      featured: true,
      productCount: 15
    },
    {
      name: 'Tea',
      description: 'Traditional and exotic tea blends sourced from the finest tea gardens',
      icon: 'leaf-outline',
      color: '#228B22',
      featured: true,
      productCount: 8
    },
    {
      name: 'Chocolate',
      description: 'Rich, decadent chocolate drinks made with premium cocoa',
      icon: 'heart-outline',
      color: '#7B3F00',
      featured: false,
      productCount: 6
    },
    {
      name: 'Coffee',
      description: 'Artisanal coffee blends and specialty coffee beverages',
      icon: 'cafe-outline',
      color: '#4B2F20',
      featured: false,
      productCount: 7
    },
    {
      name: 'Snacks',
      description: 'Delicious snacks and desserts that perfectly complement our drinks',
      icon: 'pizza-outline',
      color: '#E97451',
      featured: false,
      productCount: 12
    }
  ];

  // Product Quality Features
  productFeatures: ProductFeature[] = [
    {
      title: 'Premium Tea Leaves',
      description: 'Directly sourced from Taiwan, Japan, and India for authentic flavors',
      icon: 'diamond-outline'
    },
    {
      title: 'Fresh Dairy Products',
      description: 'Locally sourced fresh milk and cream for the perfect texture',
      icon: 'water-outline'
    },
    {
      title: 'Natural Sweeteners',
      description: 'Brown sugar, honey, and natural fruit sweeteners',
      icon: 'flower-outline'
    },
    {
      title: 'Daily Fresh Toppings',
      description: 'All toppings prepared fresh daily in our stores',
      icon: 'nutrition-outline'
    },
    {
      title: 'Customization Options',
      description: 'Personalize every aspect of your drink',
      icon: 'settings-outline'
    },
    {
      title: 'Quality Assurance',
      description: 'Every batch tested for consistency and taste',
      icon: 'checkmark-circle-outline'
    }
  ];

  // Premium Ingredients with origins
  ingredients: Ingredient[] = [
    {
      name: 'Taiwanese Tea Leaves',
      description: 'High-grade oolong and black tea from Taiwan mountains',
      icon: 'leaf-outline',
      origin: 'Taiwan'
    },
    {
      name: 'Japanese Matcha',
      description: 'Ceremonial grade matcha from Uji, Kyoto',
      icon: 'leaf-outline',
      origin: 'Japan'
    },
    {
      name: 'Fresh Dairy Milk',
      description: 'Pasteurized whole milk from local farms',
      icon: 'water-outline',
      origin: 'Local Farms'
    },
    {
      name: 'Golden Brown Sugar',
      description: 'Traditional Taiwanese brown sugar with molasses',
      icon: 'flower-outline',
      origin: 'Taiwan'
    },
    {
      name: 'Tapioca Pearls',
      description: 'Premium tapioca starch pearls cooked to perfection',
      icon: 'nutrition-outline',
      origin: 'In-house'
    },
    {
      name: 'Natural Fruit Purees',
      description: 'Fresh fruits pureed without additives',
      icon: 'nutrition-outline',
      origin: 'Local Markets'
    }
  ];

  // Product Development Process
  developmentProcess: ProductProcess[] = [
    {
      step: 1,
      title: 'Ingredient Sourcing',
      description: 'We personally select and source the finest ingredients from trusted suppliers worldwide',
      icon: 'search-outline',
      duration: '2-3 weeks'
    },
    {
      step: 2,
      title: 'Recipe Development',
      description: 'Our mixologists create and perfect new recipes through extensive testing',
      icon: 'flask-outline',
      duration: '1-2 weeks'
    },
    {
      step: 3,
      title: 'Quality Testing',
      description: 'Each product undergoes rigorous quality and taste testing',
      icon: 'checkmark-circle-outline',
      duration: '3-5 days'
    },
    {
      step: 4,
      title: 'Customer Feedback',
      description: 'Selected customers try new products and provide feedback',
      icon: 'chatbubbles-outline',
      duration: '1 week'
    },
    {
      step: 5,
      title: 'Final Launch',
      description: 'Successful products are launched with special promotions',
      icon: 'rocket-outline',
      duration: 'Launch day'
    }
  ];

  // Featured Products
  featuredProducts: ProductHighlight[] = [
    {
      name: 'Signature Brown Sugar Milk Tea',
      category: 'Milk Tea',
      description: 'Our bestselling drink with rich brown sugar syrup and fresh pearls',
      image: 'https://media.istockphoto.com/id/1336841359/photo/brown-sugar-bubble-drink.jpg?s=612x612&w=0&k=20&c=DLDG3VitrO6H8KAH5_QnzLHcdtYepaNOjOFa_yFo6Ds=',
      rating: 4.9,
      reviews: 428,
      bestseller: true
    },
    {
      name: 'Premium Taro Milk Tea',
      category: 'Milk Tea',
      description: 'Creamy taro paste blended with fresh milk and topped with pearls',
      image: 'https://media.istockphoto.com/id/1482799784/photo/sweet-and-tasty-taro-milk-tea-on-the-table.jpg?s=612x612&w=0&k=20&c=dxB-OGWZnRYnR7SfgZ_7Omqr5TIW4sEnD24kHOCqzGg=',
      rating: 4.9,
      reviews: 312,
      bestseller: true
    },
    {
      name: 'Japanese Matcha Latte',
      category: 'Tea',
      description: 'Authentic Japanese matcha with steamed milk',
      image: 'https://media.istockphoto.com/id/1482799504/photo/fresh-delicate-green-milk-tea-on-the-table.jpg?s=612x612&w=0&k=20&c=bXyLCywmfi5z-Iz7yh2sKKdcY624gYeIenRS6pvgjt4=',
      rating: 4.7,
      reviews: 189,
      bestseller: false
    }
  ];

  // Product Statistics
  productStats = [
    { label: 'Total Products', value: '48+', icon: 'fast-food-outline' },
    { label: 'Customization Options', value: '1000+', icon: 'settings-outline' },
    { label: 'Daily Fresh Ingredients', value: '25+', icon: 'nutrition-outline' },
    { label: 'Unique Recipes', value: '36', icon: 'ribbon-outline' }
  ];

  constructor(
    private toastController: ToastController,
    private alertController: AlertController,
    private router: Router,
    private profileService: ProfileService,
    private authService: AuthService
  ) {
    // Initialize user observable
    this.user$ = this.authService.currentUser$;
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
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  viewProductDetails(productId: number) {
    this.router.navigate(['/products'], { queryParams: { id: productId } });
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