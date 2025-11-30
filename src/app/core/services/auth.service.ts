import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap, timeout } from 'rxjs/operators';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _isLoggedIn$ = new BehaviorSubject<boolean>(false);
  readonly isLoggedIn$ = this._isLoggedIn$.asObservable();

  private showRenewModalSubject = new BehaviorSubject<boolean>(false);
  readonly showRenewModal$ = this.showRenewModalSubject.asObservable();

  private readonly SESSION_DURATION = 2 * 60 * 1000; // 2
  private sessionTimer: any;

  constructor(
    private http: HttpClient,
    private config: ConfigService
  ) {
    this.restoreSessionFromStorage();
  }

  private restoreSessionFromStorage(): void {
    if (this.accessToken) {
      this._isLoggedIn$.next(true);
      this.startSessionTimer();
    }
  }

  get accessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  requestOtp(identityNo: string, telephone: string): Observable<any> {
    const body = { identityNo: identityNo.trim(), telephone: telephone.trim() };
    const endpoint = this.config.getAuthEndpoint('loginWeb');

    // Debug info: endpoint and request body
    console.debug('[AuthService] requestOtp ->', { endpoint, body });

    return this.http.post<any>(endpoint, body).pipe(
      timeout(20000),
      tap(res => this.printOtpIfExists(res)),
      catchError(err => {
        // Build more informative error message for debugging
        const serverMsg = err?.error?.messageEn || err?.error?.messageAr || err?.error?.message || null;
        const statusInfo = err?.status ? `status=${err.status}` : '';
        const statusText = err?.statusText ? `statusText=${err.statusText}` : '';
        const message = serverMsg || (statusInfo || statusText ? `${statusInfo} ${statusText}`.trim() : 'فشل إرسال الكود');
        console.error('[AuthService] requestOtp failed ->', { endpoint, body, error: err });
        return throwError(() => new Error(message));
      })
    );
  }

 verifyOtp(identityNo: string, telephone: string, otp: string): Observable<any> {
  const body = {
    identityNo: identityNo.trim(),
    telephone: telephone.trim(),
    otP: otp.trim()
  };

  return this.http.post<any>(this.config.getAuthEndpoint('VerifyOtpWeb'), body).pipe(
    timeout(20000),
    tap((res: any) => {
      const responseData = res?.data?.data;

      if (!responseData) {
        console.error('بيانات الرد غير موجودة');
        return;
      }

      this.saveLoginData(responseData);

      this._isLoggedIn$.next(true);

      // DO NOT show modal immediately, only after 2 minutes via startSessionTimer
      this.startSessionTimer();

      console.log('%cتسجيل الدخول ناجح - بدء مؤقت الجلسة (2 دقيقة)', 'color:#4caf50; font-size:16px; font-weight:bold;');
    }),
    catchError(err => {
      const message = err.error?.messageEn || err.error?.messageAr || 'الكود غير صحيح';
      return throwError(() => new Error(message));
    })
  );
}
  private printOtpIfExists(res: any): void {
    const otp =
      res?.data?.data?.otP_Ref ||
      res?.data?.otP_Ref ||
      res?.otP_Ref ||
      res?.data?.data?.OTP ||
      res?.otp ||
      res?.OTP ||
      res?.data?.otpRef;

    if (otp && !this.config.isProduction) {
      console.clear();
      console.log(
        `%cOTP: ${otp}%c تم نسخه تلقائيًا`,
        'background:#1e88e5; color:white; font-size:28px; font-weight:bold; padding:12px 30px; border-radius:12px; letter-spacing:8px;',
        'color:#4caf50; font-size:16px; margin-left:20px; font-weight:bold;'
      );
      navigator.clipboard.writeText(otp.toString()).catch(() => {});
    }
  }

private saveLoginData(data: any): void {
  const token = data?.token;
  const patient = data?.patient || {};

  if (!token) {
    console.error('لم يتم العثور على التوكن في رد الـ API');
    return;
  }

  localStorage.setItem('accessToken', token);
  localStorage.setItem('refreshToken', data?.refreshToken || '');
  localStorage.setItem('isLoggedIn', 'true');

  localStorage.setItem('identityNo', patient.identityNo || '');
  localStorage.setItem('phone', patient.telephone || '');
  localStorage.setItem('fileNum', patient.fileNum || '');
  localStorage.setItem('userNameAR', patient.nameAR || 'المستخدم');
  localStorage.setItem('userNameEN', patient.nameEN || 'User');
  localStorage.setItem('patientName', patient.nameAR || patient.nameEN || 'المستخدم');

  console.log('%cتم حفظ بيانات تسجيل الدخول بنجاح', 'color:#4caf50; font-weight:bold;');
}

continueSession(): void {
  console.log('%c✅ User clicked Continue - hiding modal and renewing session', 'color:#4caf50; font-size:14px; font-weight:bold;');
  this.showRenewModalSubject.next(false);
  this.renewSession().subscribe({
    next: (res) => {
      const newToken = res?.data?.token;
      if (newToken) {
        localStorage.setItem('accessToken', newToken);
        console.log('%c✅ Token renewed successfully', 'color:#4caf50; font-weight:bold;');
      }
      this.startSessionTimer();
    },
    error: () => {
      console.error('%c❌ Session renewal failed', 'color:#e74c3c; font-weight:bold;');
      this.logout();
    }
  });
}

  renewSession(): Observable<any> {
    return this.http.post<any>(this.config.getAuthEndpoint('AutoRenew'), {}).pipe(
      timeout(10000),
      catchError(err => {
        this.logout();
        return throwError(() => err);
      })
    );
  }

private startSessionTimer(): void {
  if (this.sessionTimer) clearTimeout(this.sessionTimer);

  console.log('%c⏱️ Session timer started - modal will appear in 2 minutes', 'color:#FFA500; font-size:14px; font-weight:bold;');

  this.sessionTimer = setTimeout(() => {
    if (this.accessToken) {
      console.log('%c🔔 SESSION TIMEOUT - Showing renew modal', 'color:#e74c3c; font-size:16px; font-weight:bold; background:#ffe5e5; padding:8px;');
      this.showRenewModalSubject.next(true);
    } else {
      console.log('%cSession expired and no token found', 'color:#999;');
    }
  }, this.SESSION_DURATION);
}

  logout(): void {
    if (this.sessionTimer) clearTimeout(this.sessionTimer);
    this.showRenewModalSubject.next(false);
    localStorage.clear();
    this._isLoggedIn$.next(false);
  }

  getCurrentUser() {
    return {
      identityNo: localStorage.getItem('identityNo') || '',
      phone: localStorage.getItem('phone') || '',
      name: localStorage.getItem('patientName') || '',
      fileNum: localStorage.getItem('fileNum') || ''
    };
  }
}
