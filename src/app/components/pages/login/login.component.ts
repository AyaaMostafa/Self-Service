import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { TranslationService } from '../../../services/translation.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, TranslateModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  nationalId: string = '';
  currentLang = 'ar';

  constructor(
    private router: Router,
    private translationService: TranslationService
  ) {
    this.currentLang = this.translationService.getCurrentLang();

    // الاشتراك لتحديث اللغة والاتجاه ديناميكيًا
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });
  }

  login(form: NgForm) {
    if (form.valid) {
      console.log('تم تسجيل الدخول بنجاح:', this.nationalId);
      this.router.navigateByUrl('/dashboard');
    } else {
      form.control.markAllAsTouched();
      alert(this.translationService.translate('LOGIN.ALERT_INVALID_ID'));
    }
  }

  Register() {
    this.router.navigateByUrl('/registerpatient');
  }
}
