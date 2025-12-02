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

  constructor(
    private http: HttpClient,
    private config: ConfigService
  ) {
    this.restoreSessionFromStorage();
  }

  // Restore session on reload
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
        // try to persist the OTP (if present) so session-renew flow can validate against it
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
        // Log raw response to help diagnose where refreshToken lives
        console.debug('[AuthService] verifyOtp raw response ->', res);

        const responseData = res?.data?.data || res?.data || res;

        if (!responseData) {
          console.error('[AuthService] verifyOtp: response data not found');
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

  // SAVE LOGIN DATA
  private saveLoginData(data: any): void {
    // Try multiple possible locations/names for token and refresh token
    const token = data?.token || data?.accessToken || data?.access_token || data?.data?.token || data?.data?.accessToken || data?.data?.access_token;
    const refresh = data?.refreshToken || data?.refresh_token || data?.data?.refreshToken || data?.data?.refresh_token || data?.refreshTokenValue || '';
    const patient = data?.patient || data?.patientObj || data?.data?.patient || {};

    if (!token) {
      console.error('[AuthService] saveLoginData: access token not found in response', data);
      return;
    }

    const pId = patient.pId || patient.doid || patient.fileNum || '';

    localStorage.setItem('accessToken', token);
    localStorage.setItem('refreshToken', refresh || '');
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
      identityNo: patient.identityNo,
      hasRefreshToken: !!refresh,
      refreshLength: (refresh || '').length
    });
  }

  // RENEW SESSION
  continueSession(): void {
    this.showRenewModalSubject.next(false);

    this.renewSession().subscribe({
      next: (res) => {
        const newToken = res?.data?.token;
        if (newToken) {
          this.applyRenewedToken(newToken);
          console.log('[AuthService] Token renewed successfully');
        } else {
          // even if no token returned, restart timer conservatively
          this.startSessionTimer();
        }
      },
      error: () => {
        console.error('[AuthService] Session renewal failed');
        this.logout();
      }
    });
  }

  // Apply a newly issued token to keep the app logged-in and restart timers
  applyRenewedToken(newToken: string | null | undefined): void {
    if (newToken) {
      localStorage.setItem('accessToken', String(newToken));
    }
    localStorage.setItem('isLoggedIn', 'true');
    try {
      this._isLoggedIn$.next(true);
    } catch (e) {
      // ignore
    }
    this.startSessionTimer();
  }

  // Show/hide session renew modal (exposed for components)
  showRenewModal(): void {
    this.showRenewModalSubject.next(true);
  }

  hideRenewModal(): void {
    this.showRenewModalSubject.next(false);
  }

  renewSession(): Observable<any> {
    // Try to use the stored refresh token when calling AutoRenew.
    // Many backends expect the refresh token in the body rather than an expired access token.
    const refreshToken = localStorage.getItem('refreshToken') || '';
    const identityNo = localStorage.getItem('identityNo') || '';
    const endpoint = this.config.getAuthEndpoint('AutoRenew');
    console.debug('[AuthService] renewSession ->', { endpoint, hasRefreshToken: !!refreshToken, refreshTokenLength: refreshToken?.length, identityNo });

    if (!refreshToken) {
      console.warn('[AuthService] No refreshToken available in localStorage; AutoRenew will likely fail');
      return throwError(() => new Error('No refresh token available'));
    }

    const accessToken = this.accessToken || '';
    const loginOtp = localStorage.getItem('loginOtp') || '';

    const attempt = (body: any, headers?: Record<string, string>) => {
      const options: any = {};
      if (headers) options.headers = headers;
      return this.http.post<any>(endpoint, body, options).pipe(timeout(10000));
    };

    // Try several strategies because this API apparently does not use refresh tokens:
    // 1) Send empty body with current Authorization header (server may accept expired token for renew)
    // 2) Send body containing loginOtp under common keys (otP_Ref, otpRef, otp)
    // 3) Send identityNo in body
    // 4) Send empty body without auth

    const strategies: Array<() => any> = [];

    if (accessToken) {
      strategies.push(() => attempt({}, { Authorization: `Bearer ${accessToken}` }));
    }

    if (loginOtp) {
      strategies.push(() => attempt({ otP_Ref: loginOtp }));
      strategies.push(() => attempt({ otpRef: loginOtp }));
      strategies.push(() => attempt({ otp: loginOtp }));
    }

    if (identityNo) {
      strategies.push(() => attempt({ identityNo }));
    }

    // final attempt: empty body without auth
    strategies.push(() => attempt({}));

    // run strategies sequentially until one succeeds
    const runSequential = (i: number): Observable<any> => {
      if (i >= strategies.length) return throwError(() => new Error('All AutoRenew attempts failed'));
      try {
        return strategies[i]().pipe(
          catchError(err => {
            console.warn(`[AuthService] AutoRenew strategy ${i} failed`, err && err.status);
            // if 401 try next strategy
            return runSequential(i + 1);
          })
        );
      } catch (e) {
        return runSequential(i + 1);
      }
    };

    return runSequential(0);
  }


  //  TIMER
  private startSessionTimer(): void {
    if (this.sessionTimer) clearTimeout(this.sessionTimer);

    this.sessionTimer = setTimeout(() => {
      if (this.accessToken) {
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

    this.showRenewModalSubject.next(false);
    localStorage.clear();
    sessionStorage.clear();
    this._isLoggedIn$.next(false);
    console.log('[AuthService] Logged out successfully');
  }

  // CURRENT USER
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

  // PRINT OTP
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
