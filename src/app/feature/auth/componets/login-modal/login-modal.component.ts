// src/app/components/login-modal/login-modal.component.ts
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
  receivedOtp = '';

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
    this.errorMsg = '';
    const cleanId = this.nationalId.trim();
    const phoneWithPlus = this.phone.trim();

    this.auth.requestOtp(cleanId, phoneWithPlus).subscribe({
      next: (res) => {
        this.otpSent = true;
        const otpFromServer = res?.data?.data?.otP_Ref;
        if (otpFromServer) {
          this.receivedOtp = otpFromServer;
          this.otp = otpFromServer;
          setTimeout(() => this.verifyOtp(), 1000);
        }
      },
      error: (err: any) => {
        this.errorMsg = err.message || err.error?.messageAr || err.error?.messageEn || 'رقم الجوال غير مسجل';
      }
    });
  }

  verifyOtp() {
    this.errorMsg = '';
    const cleanId = this.nationalId.trim();
    const phoneWithPlus = this.phone.trim();
    const cleanOtp = this.otp.trim();

    this.auth.verifyOtp(cleanId, phoneWithPlus, cleanOtp).subscribe({
      next: () => {
        this.loggedIn.emit();
        this.close.emit();
      },
      error: (err: any) => {
        this.errorMsg = err.message || err.error?.messageAr || err.error?.messageEn || 'رمز التحقق غير صحيح';
      }
    });
  }

  goToRegister() {
    this.close.emit();
    this.router.navigate(['/registerpatient']);
  }
}
