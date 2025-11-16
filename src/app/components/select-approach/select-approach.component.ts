import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-select-approach',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './select-approach.component.html',
  styleUrls: ['./select-approach.component.css']
})
export class SelectApproachComponent {
  currentLang: string;

  constructor(
    private router: Router,
    private location: Location,
    private translationService: TranslationService
  ) {
    this.currentLang = this.translationService.getCurrentLang();

    // الاشتراك بأي تغيير للغة لتحديث الـ UI
    this.translationService.currentLang$.subscribe(lang => this.currentLang = lang);
  }

  // تغيير اللغة مركزي
  switchLang(lang: string) {
    this.translationService.setLang(lang);
  }

  goBack() {
    this.location.back();
  }

  goToInvoices() {
    this.router.navigate(['/invoices']);
  }

  goToBookAnAppointment() {
    this.router.navigate(['/BookAppointment']);
  }

  goToFaceAnalysis() {
    this.router.navigate(['/appointment-summary'], {
      state: {
        doctorName: this.translationService.translate('SelectApproche.FACE_ANALYSIS'),
        specialityName: this.translationService.translate('SelectApproche.DERMATOLOGY')
      }
    });
  }
}
