// src/app/feature/auth/componets/login-modal/login-modal.component.ts
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './login-modal.component.html',
  styleUrls: ['./login-modal.component.css']
})
export class LoginModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() loggedIn = new EventEmitter<void>();

  private auth = inject(AuthService);
  private router = inject(Router);

  nationalId = '';
  phone = '';
  otp = '';
  otpSent = false;
  errorMsg = '';
  loading = false;

  // تنسيق الجوال تلقائيًا
  onPhoneInput() {
    let value = this.phone.replace(/[^0-9+]/g, '');
    if (value.indexOf('+') > 0) value = value.replace(/\+/g, '');
    if (value.startsWith('+966') && value.length > 13) value = value.slice(0, 13);
    if (value.startsWith('+201') && value.length > 13) value = value.slice(0, 13);
    if (value.startsWith('00966') && value.length > 14) value = value.slice(0, 14);
    if (value.startsWith('00201') && value.length > 14) value = value.slice(0, 14);
    if (value.startsWith('05') && value.length > 10) value = value.slice(0, 10);
    if (value.startsWith('01') && value.length > 11) value = value.slice(0, 11);
    this.phone = value;
  }

  get step1Valid(): boolean {
    const idValid = this.nationalId.trim().length >= 10 && this.nationalId.trim().length <= 14;
    if (!this.phone.trim()) return false;
    const clean = this.phone.replace(/[^0-9+]/g, '');
    const egypt = /^(?:01\d{9}|\+201\d{9}|00201\d{9})$/;
    const saudi = /^(?:05\d{8}|\+9665\d{8}|009665\d{8})$/;
    return idValid && (egypt.test(clean) || saudi.test(clean));
  }

  sendOtp() {
    if (!this.step1Valid || this.loading) return;

    this.loading = true;
    this.errorMsg = '';

    const cleanId = this.nationalId.trim();
    let phoneWithPlus = this.phone.trim();

    if (/^05\d{8}$/.test(phoneWithPlus)) {
      phoneWithPlus = '+966' + phoneWithPlus.substring(1);
    }

    this.auth.requestOtp(cleanId, phoneWithPlus).subscribe({
      next: (res) => {
        this.otpSent = true;
        this.loading = false;
        this.otp = '';

        const otpFromServer = res?.data?.data?.otP_Ref;
        if (otpFromServer) {
          console.log('%c الكود وصل: ' + otpFromServer, 'background: #d4edda; color: #155724; font-size: 18px; padding: 10px;');
        }
      },
      error: (err: any) => {
        this.loading = false;
        this.errorMsg = err.message || 'فشل إرسال الكود، تأكد من البيانات';
      }
    });
  }

  verifyOtp() {
    if (this.otp.trim().length < 4 || this.loading) return;

    this.loading = true;
    this.errorMsg = '';

    const cleanId = this.nationalId.trim();
    let phoneWithPlus = this.phone.trim();
    if (/^05\d{8}$/.test(phoneWithPlus)) {
      phoneWithPlus = '+966' + phoneWithPlus.substring(1);
    }

    this.auth.verifyOtp(cleanId, phoneWithPlus, this.otp.trim()).subscribe({
      next: () => {
        this.loading = false;
        this.loggedIn.emit();
        this.close.emit();
      },
      error: (err: any) => {
        this.loading = false;
        this.errorMsg = err.message || 'الكود غير صحيح';
      }
    });
  }

  goToRegister() {
    this.close.emit();
    this.router.navigate(['/registerpatient']);
  }

  backToStep1() {
    this.otpSent = false;
    this.otp = '';
    this.errorMsg = '';
  }
}
