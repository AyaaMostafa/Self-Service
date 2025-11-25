import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { TranslationService } from '../../../core/services/translation.service';
import { CarouselComponent } from '../../../core/components/carousel/carousel.component';
import { LoginModalComponent } from '../../auth/componets/login-modal/login-modal.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TranslateModule, CarouselComponent, LoginModalComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  currentLang = 'ar';
  showLoginModal = false;
  userName = 'الزائر';
  isLoggedIn = false;

  constructor(
    private translationService: TranslationService,
    private router: Router
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    });
  }

  ngOnInit(): void {
    this.checkLoginStatus();
  }

  checkLoginStatus(): void {
    this.isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    this.userName = localStorage.getItem('userName') || 'الزائر';
    if (!this.isLoggedIn) this.showLoginModal = true;
  }

  navigateWithAuth(route: string): void {
    console.log('🎯 Navigation requested to:', route);
    
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const hasToken = !!localStorage.getItem('accessToken');
    
    console.log('🔍 Auth Check for navigation:');
    console.log('  - isLoggedIn:', isLoggedIn);
    console.log('  - hasToken:', hasToken);
    
    if (isLoggedIn && hasToken) {
      console.log('✅ User is authenticated, navigating to:', route);
      this.router.navigate([route]);
    } else {
      console.log('❌ User not authenticated, showing login modal');
      localStorage.setItem('pendingRoute', route); // Store the intended route
      this.showLoginModal = true;
    }
  }

  onLoginSuccess(): void {
    console.log('🎉 Login successful, updating auth status');
    this.checkLoginStatus();
    this.showLoginModal = false;
    
    // Check for pending route navigation
    const pendingRoute = localStorage.getItem('pendingRoute');
    if (pendingRoute) {
      console.log('📍 Navigating to pending route:', pendingRoute);
      localStorage.removeItem('pendingRoute'); // Clean up
      this.router.navigate([pendingRoute]);
    }
  }

  goToMedicalApprovals()  { this.navigateWithAuth('/medicalapprovals'); }
  goToSickLeave()         { this.navigateWithAuth('/SickLeave'); }
  goToMedicalReports()    { this.navigateWithAuth('/medicalreports'); }
  goToInvoices()          { this.navigateWithAuth('/invoices'); }
  goToSelectApproch()     { this.navigateWithAuth('/SelectApproach'); }
  goToPrescriptions()     { this.navigateWithAuth('/Prescriptions'); }

  logout(): void {
    localStorage.clear();
    this.checkLoginStatus();
    this.showLoginModal = true;
  }
}
