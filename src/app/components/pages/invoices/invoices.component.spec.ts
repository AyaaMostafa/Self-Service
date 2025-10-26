import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.css']
})
export class InvoicesComponent {
  currentLang = 'ar';

  constructor(private location: Location, private translate: TranslateService) {
    // استخدام اللغة الافتراضية
    this.translate.setDefaultLang('ar');
    this.translate.use('ar');
  }

  goBack() {
    this.location.back();
  }

  // دالة لتغيير اللغة بناء على الزرار
  switchLang(lang: string) {
    this.currentLang = lang;
    this.translate.use(lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  }
}
