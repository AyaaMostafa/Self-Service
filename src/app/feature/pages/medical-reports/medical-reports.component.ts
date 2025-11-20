import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-lab-reports',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: '../lab-reports/lab-reports.component.html',
  styleUrls: ['../medical-reports/medical-reports.component.css']  // Reuse same CSS
})
export class LabReportsComponent {
  currentLang = 'ar';

  constructor(
    private location: Location,
    private translationService: TranslationService
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });
  }

  goBack() { this.location.back(); }

  printReport(fileName: string) {
    window.open(`assets/reports/${fileName}`, '_blank');
  }

  downloadReport() {
    const alertBox = document.createElement('div');
    alertBox.innerText = 'سيتم إرسال التقرير إلى رقم الواتس الخاص بك';
    alertBox.style.cssText = `
      position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
      background:#4caf50;color:white;padding:20px 30px;border-radius:12px;
      font-size:16px;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,0.3);
      transition:opacity 0.4s;
    `;
    document.body.appendChild(alertBox);
    setTimeout(() => {
      alertBox.style.opacity = '0';
      setTimeout(() => document.body.removeChild(alertBox), 400);
    }, 2000);
  }
}
