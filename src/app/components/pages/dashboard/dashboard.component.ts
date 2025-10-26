import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { CarouselComponent } from '../../../components/carousel/carousel/carousel.component';
import { Router } from '@angular/router';
import { TranslationService } from '../../../services/translation.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TranslateModule, CarouselComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  currentLang = 'ar';

  constructor(
    private translationService: TranslationService,
    private router: Router
  ) {
    // ضبط اللغة الحالية حسب ما تم اختياره في Navbar
    this.currentLang = this.translationService.getCurrentLang();

    // الاشتراك لتحديث اللغة ديناميكيًا
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });
  }

  logout() {
    this.router.navigate(['/login']);  }

  goToMedicalApprovals() {
    this.router.navigate(['/medicalapprovals']);
  }

  goToSickLeave() {
    this.router.navigate(['/SickLeave']);
  }

  goToMedicalReports() {
    this.router.navigate(['/medicalreports']);
  }

  goToInvoices() {
    this.router.navigate(['/invoices']);
  }

  goToSelectApproch() {
    this.router.navigate(['/SelectApproach']);
  }
}
