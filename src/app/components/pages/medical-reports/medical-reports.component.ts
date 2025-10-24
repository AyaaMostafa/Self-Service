import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../services/translation.service';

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
    Swal.fire({
      icon: 'success',
      title: 'تم الإرسال بنجاح',
      text: 'تم إرسال التقرير إلى رقم الهاتف المسجل لدينا.',
      confirmButtonText: 'حسناً',
      confirmButtonColor: '#198754',
      timer: 2500
    });
  }
}
