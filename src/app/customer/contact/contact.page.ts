import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService } from '../../services/profile.service';
import { AuthService } from '../../services/auth.service';
import { Observable } from 'rxjs';

interface ContactInfo {
  icon: string;
  title: string;
  value: string;
  link?: string;
}

interface SocialMedia {
  name: string;
  icon: string;
  url: string;
  color: string;
}

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './contact.page.html',
  styleUrls: ['./contact.page.scss']
})
export class ContactPage implements OnInit {
  menuOpen = false;
  
  // User data
  user$: Observable<any>;
  user: any;

  // Contact Form Data
  contactForm = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  // Contact Information
  contactInfo: ContactInfo[] = [
    {
      icon: 'call-outline',
      title: 'Phone',
      value: '+63 912 345 6789',
      link: 'tel:+639123456789'
    },
    {
      icon: 'mail-outline',
      title: 'Email',
      value: 'hello@chokotomilktea.com',
      link: 'mailto:hello@chokotomilktea.com'
    },
    {
      icon: 'location-outline',
      title: 'Address',
      value: '123 Main Street, Quezon City, Metro Manila, Philippines',
      link: 'https://maps.google.com'
    },
    {
      icon: 'time-outline',
      title: 'Business Hours',
      value: 'Mon-Sun: 10:00 AM - 10:00 PM'
    }
  ];

  // Social Media Links
  socialMedia: SocialMedia[] = [
    {
      name: 'Facebook',
      icon: 'logo-facebook',
      url: 'https://facebook.com/chokotomilktea',
      color: '#1877F2'
    },
    {
      name: 'Instagram',
      icon: 'logo-instagram',
      url: 'https://instagram.com/chokotomilktea',
      color: '#E4405F'
    },
    {
      name: 'Twitter',
      icon: 'logo-twitter',
      url: 'https://twitter.com/chokotomilktea',
      color: '#1DA1F2'
    },
    {
      name: 'TikTok',
      icon: 'logo-tiktok',
      url: 'https://tiktok.com/@chokotomilktea',
      color: '#000000'
    }
  ];

  // FAQ Data
  faqs = [
    {
      question: 'What are your delivery areas?',
      answer: 'We currently deliver within Metro Manila and selected areas in nearby provinces. Check our app for availability in your area.',
      open: false
    },
    {
      question: 'Do you offer franchise opportunities?',
      answer: 'Yes! We are open to franchise partnerships. Please send us an inquiry through our contact form or email us directly.',
      open: false
    },
    {
      question: 'Can I customize my drink order?',
      answer: 'Absolutely! You can adjust sugar levels, ice levels, and add extra toppings to customize your perfect drink.',
      open: false
    },
    {
      question: 'Do you have vegan or dairy-free options?',
      answer: 'Yes, we offer plant-based milk alternatives including oat milk, almond milk, and soy milk for most of our drinks.',
      open: false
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

  toggleFaq(index: number) {
    this.faqs[index].open = !this.faqs[index].open;
  }

  async submitContactForm() {
    // Validate form
    if (!this.contactForm.name || !this.contactForm.email || !this.contactForm.message) {
      const toast = await this.toastController.create({
        message: 'Please fill in all required fields',
        duration: 3000,
        position: 'top',
        color: 'danger'
      });
      toast.present();
      return;
    }

    // Simulate form submission
    const toast = await this.toastController.create({
      message: 'Message sent successfully! We\'ll get back to you soon.',
      duration: 3000,
      position: 'top',
      color: 'success'
    });
    toast.present();

    // Reset form
    this.contactForm = {
      name: '',
      email: '',
      subject: '',
      message: ''
    };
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