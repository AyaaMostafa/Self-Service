import { Component, EventEmitter, Input, Output, OnInit, OnDestroy, ViewEncapsulation, inject } from '@angular/core';
import { AuthService } from '../../../../core/services/auth.service';
import { Router } from '@angular/router';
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
  private router = inject(Router);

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
    this.performLogoutAndRedirect();
    this.logout.emit();
  }

  private startCountdown() {
    this.countdownInterval = setInterval(() => {
      this.countdownSeconds--;
      if (this.countdownSeconds <= 0) {
        this.performLogoutAndRedirect();
      }
    }, 1000);
    // Also set a safety logout timeout at 1.5 minutes (90 seconds)
    // Also set a safety logout timeout at 1.5 minutes (90 seconds)
    this.logoutTimeout = setTimeout(() => {
      this.performLogoutAndRedirect();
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

  // Utility: mask a sensitive string leaving a small prefix visible
  maskValue(value: string | null | undefined, visibleChars: number = 1, maskChar: string = '*', maskCount: number = 6): string {
    if (!value) return '';
    const str = String(value);
    const prefix = str.slice(0, visibleChars);
    return prefix + maskChar.repeat(maskCount);
  }

  private async performLogoutAndRedirect() {
    try {
      this.clearTimers();
      this.clearStorageData();

      // Call auth.logout which clears local/session storage
      if (this.auth && typeof this.auth.logout === 'function') {
        try {
          this.auth.logout();
        } catch (e) {
          console.warn('[SessionRenewModal] auth.logout failed', e);
        }
      }

      // Attempt to clear browser caches (if available)
      try {
        const win: any = window as any;
        if (win.caches && typeof win.caches.keys === 'function') {
          const keys = await win.caches.keys();
          await Promise.all(keys.map((k: string) => win.caches.delete(k)));
        }
      } catch (e) {
        // ignore cache-clear failures
      }

      // Navigate to dashboard/root so user sees login screen
      try {
        await this.router.navigate(['/']);
      } catch (e) {
        // ignore navigation failures
      }
    } catch (err) {
      console.error('[SessionRenewModal] performLogoutAndRedirect failed', err);
    }
  }
}

