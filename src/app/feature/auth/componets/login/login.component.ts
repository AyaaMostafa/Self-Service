import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../core/services/translation.service';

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
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });



    // Redirect to dashboard if already logged in
    if (localStorage.getItem('isLoggedIn')) {
      this.router.navigate(['/dashboard']);
    }
  }

  login(form: NgForm) {
    if (form.valid) {
      console.log('تم تسجيل الدخول بنجاح:', this.nationalId);

      // Save login state
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userName', 'علاء حسين'); // You can use real name later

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
