import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-appointment-summary',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './appointment-summary.component.html',
  styleUrls: ['./appointment-summary.component.css']
})
export class AppointmentSummaryComponent {
  specialityName: string = '';
  doctorName: string = '';
  isConfirmed = false;
  bookingNumber: number | null = null;

  currentLang: string;

  // رقم الدور المتسلسل لكل زيارة (مؤقت)
  private static queueCounter: number = 0;

  constructor(private router: Router, private translationService: TranslationService) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras.state as { specialityName?: string; doctorName?: string };
    this.specialityName = state?.specialityName ?? '';
    this.doctorName = state?.doctorName ?? '';

    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });
  }

  confirmBooking() {
    AppointmentSummaryComponent.queueCounter++; // زيادة الرقم تلقائيًا
    this.bookingNumber = AppointmentSummaryComponent.queueCounter;
    this.isConfirmed = true;
  }

  goToMainMenu() {
    this.isConfirmed = false;
    this.router.navigate(['/dashboard']);
  }
}
