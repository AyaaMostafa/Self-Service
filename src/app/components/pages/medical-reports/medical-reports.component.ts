import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-medical-reports',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './medical-reports.component.html',
  styleUrls: ['./medical-reports.component.css']
})
export class MedicalReportsComponent {
  currentLang = 'ar';

  constructor(
    private location: Location,
    private translationService: TranslationService
  ) {
    // ضبط اللغة الحالية حسب ما هو محدد في Navbar
    this.currentLang = this.translationService.getCurrentLang();

    // الاشتراك لتحديث اللغة ديناميكيًا عند تغييرها من Navbar
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });
  }

  goBack() {
    this.location.back();
  }
  printReport(fileName: string) {
    const pdfUrl = `assets/reports/${fileName}`;
    window.open(pdfUrl, '_blank'); 
  }

downloadReport() {
  const alertBox = document.createElement('div');
  alertBox.innerText = '📱 سيتم إرسال التقرير إلى رقم الواتس الخاص بك';
  alertBox.style.position = 'fixed';
  alertBox.style.top = '50%';
  alertBox.style.left = '50%';
  alertBox.style.transform = 'translate(-50%, -50%)';
  alertBox.style.background = '#4caf50';
  alertBox.style.color = '#fff';
  alertBox.style.padding = '20px 30px';
  alertBox.style.borderRadius = '10px';
  alertBox.style.fontSize = '16px';
  alertBox.style.boxShadow = '0 2px 10px rgba(0,0,0,0.2)';
  alertBox.style.zIndex = '9999';
  alertBox.style.transition = 'opacity 0.3s';

  document.body.appendChild(alertBox);

  setTimeout(() => {
    alertBox.style.opacity = '0';
    setTimeout(() => document.body.removeChild(alertBox), 300);
  }, 2000);
}

}
