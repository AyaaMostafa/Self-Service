import { Component, EventEmitter, Input, Output, OnInit, OnDestroy, ViewEncapsulation, inject } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-session-renew-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './session-renew-modal.component.html',
  styleUrls: ['./session-renew-modal.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class SessionRenewModalComponent implements OnInit, OnDestroy {
  @Input() identityNo: string = '';
  @Input() phone: string = '';
  @Output() continue = new EventEmitter<void>();
  @Output() logout = new EventEmitter<void>();

  private auth = inject(AuthService);

  // OTP & State Management
  showOtpInput = false;
  otpInput = '';
  otpError = '';
  otpSuccess = '';
  countdownSeconds = 90; // 1.5 minutes = 90 seconds
  private countdownInterval: any;
  private logoutTimeout: any;

  ngOnInit(): void {
    this.startCountdown();
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  onContinueClicked() {
    this.showOtpInput = true;
    this.otpInput = '';
    this.otpError = '';
    this.otpSuccess = '';
  }

  verifyOtp() {
    this.otpError = '';
    this.otpSuccess = '';

    // Get the OTP that was saved during login
    const savedOtp = localStorage.getItem('loginOtp');
    const userOtp = this.otpInput.trim();

    if (!savedOtp) {
      this.otpError = 'خطأ: لم يتم العثور على رمز التحقق الأصلي. يرجى تسجيل الدخول مجددًا.';
      console.error('[SessionRenewModal] No saved OTP found in localStorage');
      return;
    }

    if (userOtp === savedOtp) {
      this.otpSuccess = 'تم التحقق بنجاح! تمت إعادة تفعيل الجلسة.';
      this.otpError = '';

      // Client-only session renew: do not call AutoRenew API. Just keep the user logged-in
      // and restart the session timer. This honors the user's request to avoid AutoRenew.
      try {
        this.auth.applyRenewedToken(null);
        this.auth.hideRenewModal();
        this.clearTimers();
        setTimeout(() => this.continue.emit(), 400);
      } catch (e) {
        console.error('[SessionRenewModal] applyRenewedToken failed', e);
        this.otpError = 'حدث خطأ داخلي. يرجى تسجيل الخروج ثم تسجيل الدخول مجدداً.';
        this.otpSuccess = '';
      }
    } else {
      this.otpError = 'رمز التحقق غير صحيح. يرجى المحاولة مجددًا.';
      console.warn('[SessionRenewModal] OTP mismatch - user entered: ' + userOtp + ', expected: ' + savedOtp);
    }
  }

  onLogout() {
    this.clearTimers();
    this.clearStorageData();
    // call auth logout if available and notify parent
    try {
      if (this.auth && typeof this.auth.logout === 'function') this.auth.logout();
    } catch (e) {
      console.warn('[SessionRenewModal] auth.logout failed', e);
    }
    this.logout.emit();
  }

  private startCountdown() {
    this.countdownInterval = setInterval(() => {
      this.countdownSeconds--;
      if (this.countdownSeconds <= 0) {
        this.clearTimers();
        this.clearStorageData();
        this.logout.emit();
      }
    }, 1000);
    // Also set a safety logout timeout at 1.5 minutes (90 seconds)
    // Also set a safety logout timeout at 1.5 minutes (90 seconds)
    this.logoutTimeout = setTimeout(() => {
      this.clearTimers();
      this.clearStorageData();
      this.logout.emit();
    }, 90000); // 90 seconds = 1.5 minutes
  }

  private clearTimers() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
    if (this.logoutTimeout) {
      clearTimeout(this.logoutTimeout);
    }
  }

  private clearStorageData() {
    localStorage.removeItem('loginOtp');
    localStorage.removeItem('sessionRenewToken');
    localStorage.removeItem('lastSessionRenewal');
    // storage cleared
  }
}

