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
    if (localStorage.getItem('isLoggedIn') === 'true') {
      this.router.navigate([route]);
    } else {
      this.router.navigate(['/dashboard'], { state: { redirectTo: route } });
      this.showLoginModal = true;
    }
  }

  onLoginSuccess(): void {
    this.checkLoginStatus();
    this.showLoginModal = false;
    const redirectTo = history.state.redirectTo || '/dashboard';
    if (redirectTo !== '/dashboard') this.router.navigate([redirectTo]);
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
