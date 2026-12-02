import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProfileService } from '../../services/profile.service';
import { AuthService } from '../../services/auth.service';
import { Observable } from 'rxjs';

interface Developer {
  name: string;
  role: string;
  image: string;
  bio: string;
  skills: string[];
  social: {
    github?: string;
    linkedin?: string;
    email?: string;
    portfolio?: string;
  };
}

interface TechStack {
  name: string;
  icon: string;
  category: string;
}

@Component({
  selector: 'app-developers',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './developers.page.html',
  styleUrls: ['./developers.page.scss']
})
export class DevelopersPage implements OnInit {
  menuOpen = false;
  
  // User data
  user$: Observable<any>;
  user: any;

  // Developer Team
developers: Developer[] = [
    {
      name: 'Trisha Mae Navarro',
      role: 'Lead Developer',
      image: 'assets/navarro_1x1.jpg',
      bio: 'Information Technology student responsible for full-stack development of the application. Building comprehensive skills in frontend, backend, and mobile development through hands-on project experience.',
      skills: ['Angular', 'Ionic', 'TypeScript', 'Node.js', 'HTML/CSS'],
      social: {
        github: 'https://github.com/trisha',
        linkedin: 'https://linkedin.com/in/trisha',
        email: 'trisha@chokotomilktea.com',
        portfolio: 'https://trisha.dev'
      }
    },
    {
      name: 'Fergus Howard Pabalan',
      role: 'Project Administrator',
      image: 'assets/pabalan_1x1.jpg',
      bio: 'Information Technology student managing project coordination and administrative tasks. Ensuring efficient project delivery and quality assurance.',
      skills: ['Project Management', 'UI/UX Design', 'Angular', 'SCSS'],
      social: {
        github: 'https://github.com/howard',
        linkedin: 'https://linkedin.com/in/howard',
        email: 'howard@chokotomilktea.com',
        portfolio: 'https://howard.design'
      }
    }
  ];

  // Tech Stack
  techStack: TechStack[] = [
    { name: 'Angular', icon: 'logo-angular', category: 'Frontend' },
    { name: 'Ionic', icon: 'logo-ionic', category: 'Mobile' },
    { name: 'TypeScript', icon: 'logo-javascript', category: 'Language' },
    { name: 'Node.js', icon: 'logo-nodejs', category: 'Backend' },
    { name: 'Firebase', icon: 'flame-outline', category: 'Database' },
    { name: 'GitHub', icon: 'logo-github', category: 'Version Control' }
  ];

  // Project Stats
  projectStats = [
    { label: 'Lines of Code', value: '50K+', icon: 'code-outline' },
    { label: 'Features', value: '100+', icon: 'construct-outline' },
    { label: 'Components', value: '80+', icon: 'cube-outline' },
    { label: 'Coffee Consumed', value: '∞', icon: 'cafe-outline' }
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