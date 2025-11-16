import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-medical-approvals',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './medical-approvals.component.html',
  styleUrls: ['./medical-approvals.component.css']
})
export class MedicalApprovalsComponent {
  currentLang = 'ar';
isRTL: any;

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
}
