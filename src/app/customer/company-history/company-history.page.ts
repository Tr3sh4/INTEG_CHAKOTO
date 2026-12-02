import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService } from '../../services/profile.service';
import { AuthService } from '../../services/auth.service';
import { Observable } from 'rxjs';

interface Milestone {
  year: string;
  title: string;
  description: string;
  icon: string;
}

interface Value {
  title: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-company-history',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './company-history.page.html',
  styleUrls: ['./company-history.page.scss']
})
export class CompanyHistoryPage implements OnInit {
  menuOpen = false;
  
  // User data
  user$: Observable<any>;
  user: any;

  // Company Info
  companyInfo = {
    name: 'Chakoto Milk Tea',
    founded: '2024',
    tagline: 'Brewing Happiness, One Cup at a Time',
    description: 'Chakoto Milk Tea is a premium beverage brand dedicated to bringing authentic, high-quality milk tea and refreshing drinks to the Philippines. We combine traditional tea-making techniques with modern flavors to create unique experiences for every customer.',
    mission: 'To provide exceptional quality beverages that bring joy and comfort to every customer, while promoting sustainable practices and supporting local communities.',
    vision: 'To become the most loved and trusted milk tea brand in the Philippines, known for our commitment to quality, innovation, and customer satisfaction.',
    email: 'hello@chakotomilktea.com',
    phone: '+63 912 345 6789',
    address: '123 Main Street, Quezon City, Metro Manila, Philippines'
  };

  // Statistics
  stats = [
    { label: 'Happy Customers', value: '50K+', icon: 'people-outline' },
    { label: 'Stores Nationwide', value: '25+', icon: 'storefront-outline' },
    { label: 'Drinks Served', value: '500K+', icon: 'cafe-outline' },
    { label: 'Years of Excellence', value: '1+', icon: 'trophy-outline' }
  ];

  // Core Values
  values: Value[] = [
    {
      title: 'Quality First',
      description: 'We use only premium ingredients and maintain the highest standards in every drink we serve.',
      icon: 'shield-checkmark-outline'
    },
    {
      title: 'Customer Satisfaction',
      description: 'Your happiness is our priority. We strive to exceed expectations with every order.',
      icon: 'heart-outline'
    },
    {
      title: 'Innovation',
      description: 'Constantly creating new flavors and experiences while honoring traditional methods.',
      icon: 'bulb-outline'
    },
    {
      title: 'Sustainability',
      description: 'Committed to eco-friendly practices and supporting local communities.',
      icon: 'leaf-outline'
    },
    {
      title: 'Integrity',
      description: 'Operating with transparency and honesty in all our business practices.',
      icon: 'ribbon-outline'
    },
    {
      title: 'Community',
      description: 'Building connections and giving back to the communities we serve.',
      icon: 'people-circle-outline'
    }
  ];

  // Timeline/Milestones
  milestones: Milestone[] = [
    {
      year: '2024',
      title: 'Grand Opening',
      description: 'Opened our first flagship store in Quezon City with overwhelming community support.',
      icon: 'flag-outline'
    },
    {
      year: '2024 Q2',
      title: 'Expansion Begins',
      description: 'Opened 5 new locations across Metro Manila, bringing our unique flavors to more customers.',
      icon: 'trending-up-outline'
    },
    {
      year: '2024 Q3',
      title: 'Award Recognition',
      description: 'Recognized as "Best New Milk Tea Brand" by Philippine Food & Beverage Association.',
      icon: 'trophy-outline'
    },
    {
      year: '2024 Q4',
      title: 'Mobile App Launch',
      description: 'Launched our mobile ordering app for convenient delivery and pickup services.',
      icon: 'phone-portrait-outline'
    }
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