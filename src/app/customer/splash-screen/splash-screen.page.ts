// src/app/customer/splash-screen/splash-screen.page.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-splash-screen',
  templateUrl: './splash-screen.page.html',
  styleUrls: ['./splash-screen.page.scss'],
  standalone: true,
  imports: [IonicModule]
})
export class SplashScreenPage implements OnInit {

  constructor(
    private router: Router
  ) {}

  ngOnInit() {
    // Show splash for 2 seconds then navigate to home
    setTimeout(() => {
      this.router.navigate(['/home']);
    }, 2000);
  }
}