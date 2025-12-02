import { Component, EventEmitter, Input, Output, OnInit, OnDestroy, ViewEncapsulation, inject } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-session-renew-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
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
    console.log('%cSessionRenewModal opened', 'color:#29CAD2; font-size:14px; font-weight:bold;', { identityNo: this.identityNo, phone: this.phone });
    this.startCountdown();
  }

  ngOnDestroy(): void {
    this.clearTimers();
  }

  onContinueClicked() {
    console.log('%cUser clicked Continue - showing OTP input', 'color:#29CAD2; font-size:12px;');
    this.showOtpInput = true;
    this.otpInput = '';
    this.otpError = '';
    this.otpSuccess = '';
  }

  verifyOtp() {
    console.log('%cVerifying OTP', 'color:#29CAD2; font-size:12px;');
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
      console.log('%cOTP verified successfully (client-side session renewed)', 'color:#10b981; font-size:12px;');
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
    console.log('%cUser clicked Logout from Session Modal', 'color:#e74c3c; font-size:12px;');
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
    console.log('%cStarting 90-second countdown for auto-logout', 'color:#f59e0b; font-size:12px;');

    this.countdownInterval = setInterval(() => {
      this.countdownSeconds--;
      console.log(`[SessionRenewModal] Countdown: ${this.countdownSeconds}s remaining`);

      if (this.countdownSeconds <= 0) {
        this.clearTimers();
        console.log('%cAuto-logout triggered: session timeout', 'color:#e74c3c; font-size:12px;');
        this.clearStorageData();
        this.logout.emit();
      }
    }, 1000);

    // Also set a safety logout timeout at 1.5 minutes (90 seconds)
    this.logoutTimeout = setTimeout(() => {
      console.log('%cFallback auto-logout: 1.5 minute timeout reached', 'color:#e74c3c; font-size:12px;');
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
    console.log('%cClearing OTP and session data from localStorage', 'color:#f59e0b; font-size:12px;');
    localStorage.removeItem('loginOtp');
    localStorage.removeItem('sessionRenewToken');
    localStorage.removeItem('lastSessionRenewal');
    console.log('[SessionRenewModal] Storage cleared: loginOtp, sessionRenewToken, lastSessionRenewal');
  }
}

