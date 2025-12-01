import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { TranslationService } from '../../../core/services/translation.service';
import { AuthService } from '../../../core/services/auth.service';
import { CarouselComponent } from '../../../core/components/carousel/carousel.component';
import { LoginModalComponent } from '../../auth/componets/login-modal/login-modal.component';
import { SessionRenewModalComponent } from '../../auth/componets/session-renew-modal/session-renew-modal.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    CarouselComponent,
    LoginModalComponent,
    SessionRenewModalComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentLang = 'ar';
  showLoginModal = false;
  userName = 'الزائر';
  isLoggedIn = false;
  private langSub?: Subscription;
  private authSub?: Subscription;

  constructor(
    private translationService: TranslationService,
    private router: Router,
    public authService: AuthService
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.langSub = this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    });
  }

  ngOnInit(): void {
    this.checkLoginStatus();
     this.authSub = this.authService.isLoggedIn$.subscribe(status => {
    this.isLoggedIn = status;

    if (status) {
      const user = this.authService.getCurrentUser();
      this.userName = user.name || 'المستخدم';
      this.showLoginModal = false;
    } else {
      this.userName = 'الزائر';
    }
  });
  }

  ngOnDestroy(): void {
    if (this.langSub) this.langSub.unsubscribe();
    if (this.authSub) this.authSub.unsubscribe(); 
  }

  checkLoginStatus(): void {
  const token = localStorage.getItem('accessToken');

  if (token) {
    this.isLoggedIn = true;
    this.userName = localStorage.getItem('patientName') || 'المستخدم';
  } else {
    this.isLoggedIn = false;
    this.userName = 'الزائر';
    this.showLoginModal = false; 
  }
}

  formatPhone(phone: string): string {
    if (!phone) return '';
    return phone.startsWith('+966') ? '0' + phone.slice(4) : phone;
  }

  navigateWithAuth(route: string): void {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const hasToken = !!localStorage.getItem('accessToken');

    if (isLoggedIn && hasToken) {
      this.router.navigate([route]);
    } else {
      localStorage.setItem('pendingRoute', route);
      this.showLoginModal = true;
    }
  }

  onLoginSuccess(): void {
    this.checkLoginStatus();
    this.showLoginModal = false;
    const pendingRoute = localStorage.getItem('pendingRoute');
    if (pendingRoute) {
      localStorage.removeItem('pendingRoute');
      this.router.navigate([pendingRoute]);
    }
  }

  onSessionContinue(): void {
    this.authService.continueSession();
    this.showLoginModal = false;
    this.router.navigate(['/']);
  }

  goToMedicalApprovals() { this.navigateWithAuth('/medicalapprovals'); }
  goToSickLeave() { this.navigateWithAuth('/SickLeave'); }
  goToMedicalReports() { this.navigateWithAuth('/medicalreports'); }
  goToInvoices() { this.navigateWithAuth('/invoices'); }
  goToSelectApproch() { this.navigateWithAuth('/SelectApproach'); }
  goToPrescriptions() { this.navigateWithAuth('/Prescriptions'); }
}
