import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap, timeout } from 'rxjs/operators';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // LOGIN STATE
  private _isLoggedIn$ = new BehaviorSubject<boolean>(false);
  readonly isLoggedIn$ = this._isLoggedIn$.asObservable();

  // SESSION RENEW MODAL
  private showRenewModalSubject = new BehaviorSubject<boolean>(false);
  readonly showRenewModal$ = this.showRenewModalSubject.asObservable();

  private readonly SESSION_DURATION = 2 * 60 * 1000; // 2 minutes
  private sessionTimer: any;
  private sessionInterval: any;

  constructor(
    private http: HttpClient,
    private config: ConfigService
  ) {
    this.restoreSessionFromStorage();
  }

  private restoreSessionFromStorage(): void {
    const token = this.accessToken;

    if (token) {
      console.log('[AuthService] Session restored from localStorage');
      this._isLoggedIn$.next(true);
      this.startSessionTimer();
    } else {
      this._isLoggedIn$.next(false);
    }
  }

  get accessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  // REQUEST OTP
  requestOtp(identityNo: string, telephone: string): Observable<any> {
    const body = { identityNo: identityNo.trim(), telephone: telephone.trim() };
    const endpoint = this.config.getAuthEndpoint('loginWeb');

    console.debug('[AuthService] requestOtp ->', { endpoint, body });

    return this.http.post<any>(endpoint, body).pipe(
      timeout(20000),
      tap(res => {
        this.printOtpIfExists(res);
        const otp =
          res?.data?.data?.otP_Ref ||
          res?.data?.otP_Ref ||
          res?.otP_Ref ||
          res?.data?.data?.OTP ||
          res?.otp ||
          res?.OTP ||
          res?.data?.otpRef ||
          null;

        if (otp) {
          try {
            localStorage.setItem('loginOtp', String(otp));
            console.log('[AuthService] Saved loginOtp to localStorage for session renew flow');
          } catch (e) {
            console.warn('[AuthService] Failed to save loginOtp to localStorage', e);
          }
        }
      }),
      catchError(err => {
        const serverMsg =
          err?.error?.messageEn ||
          err?.error?.messageAr ||
          err?.error?.message ||
          null;

        const message = serverMsg || 'فشل إرسال الكود';
        console.error('[AuthService] requestOtp failed ->', err);

        return throwError(() => new Error(message));
      })
    );
  }


  // VERIFY OTP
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
        this.startSessionTimer();

        console.log('[AuthService] User logged in successfully');
      }),
      catchError(err => {
        const message = err?.error?.messageEn || err?.error?.messageAr || 'الكود غير صحيح';
        return throwError(() => new Error(message));
      })
    );
  }

  private saveLoginData(data: any): void {
    const token = data?.token;
    const patient = data?.patient || {};

    if (!token) {
      console.error('لم يتم العثور على التوكن في الـ API');
      return;
    }

    const pId = patient.pId || patient.doid || patient.fileNum || '';

    localStorage.setItem('accessToken', token);
    localStorage.setItem('refreshToken', data?.refreshToken || '');
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('pId', pId.toString());
    localStorage.setItem('identityNo', patient.identityNo || '');
    localStorage.setItem('doid', patient.doid || '');
    localStorage.setItem('phone', patient.telephone || '');
    localStorage.setItem('fileNum', patient.fileNum || '');
    localStorage.setItem('userNameAR', patient.nameAR || 'المستخدم');
    localStorage.setItem('userNameEN', patient.nameEN || 'User');
    localStorage.setItem('patientName', patient.nameAR || patient.nameEN || 'المستخدم');

    console.log('[AuthService] Login data saved:', {
      pId,
      doid: patient.doid,
      fileNum: patient.fileNum,
      identityNo: patient.identityNo
    });
  }

  continueSession(): void {
    this.showRenewModalSubject.next(false);

    this.renewSession().subscribe({
      next: (res) => {
        const newToken = res?.data?.token;
        if (newToken) {
          localStorage.setItem('accessToken', newToken);
          console.log('[AuthService] Token renewed successfully');
        }
        this.startSessionTimer();
      },
      error: () => {
        console.error('[AuthService] Session renewal failed');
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


  // SESSION TIMER
  private startSessionTimer(): void {
    // clear any existing timers/intervals
    if (this.sessionTimer) {
      clearTimeout(this.sessionTimer);
      this.sessionTimer = null;
    }
    if (this.sessionInterval) {
      clearInterval(this.sessionInterval);
      this.sessionInterval = null;
    }

    this.sessionInterval = setInterval(() => {
      try {
        if (this.accessToken) {
          if (!this.showRenewModalSubject.getValue()) {
            this.showRenewModalSubject.next(true);
          }
        }
      } catch (e) {
        console.warn('[AuthService] session interval check failed', e);
      }
    }, this.SESSION_DURATION);

    // also set a one-off timeout to show the modal after the first interval delay
    this.sessionTimer = setTimeout(() => {
      if (this.accessToken && !this.showRenewModalSubject.getValue()) {
        this.showRenewModalSubject.next(true);
      }
    }, this.SESSION_DURATION);
  }


  // LOGOUT
  logout(): void {
    if (this.sessionTimer) {
      clearTimeout(this.sessionTimer);
      this.sessionTimer = null;
    }
    if (this.sessionInterval) {
      clearInterval(this.sessionInterval);
      this.sessionInterval = null;
    }

    this.showRenewModalSubject.next(false);
    localStorage.clear();
    sessionStorage.clear();
    this._isLoggedIn$.next(false);
    console.log('[AuthService] Logged out successfully');
  }

  getCurrentUser() {
    return {
      pId: localStorage.getItem('pId') || '',
      identityNo: localStorage.getItem('identityNo') || '',
      phone: localStorage.getItem('phone') || '',
      name: localStorage.getItem('patientName') || '',
      fileNum: localStorage.getItem('fileNum') || '',
      doid: localStorage.getItem('doid') || ''
    };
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
      console.log(`%cOTP is: ${otp}`, 'color: white; font-size: 16px; font-weight: bold;');
      navigator.clipboard.writeText(otp.toString()).catch(() => {});
    }
  }
}
