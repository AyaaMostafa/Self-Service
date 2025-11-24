import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://appointment.rsys.life:85/api/Authorization';

  private _isLoggedIn$ = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this._isLoggedIn$.asObservable();

  constructor(
    private http: HttpClient,
    private config: ConfigService
  ) {
    this._isLoggedIn$.next(!!this.accessToken);
  }

  get accessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  get refreshTokenValue(): string | null {
    return localStorage.getItem('refreshToken');
  }

  requestOtp(identityNo: string, telephone: string): Observable<any> {
    const body = { identityNo: identityNo.trim(), telephone: telephone.trim() };

    return this.http.post<any>(`${this.apiUrl}/Login`, body).pipe(
      tap(res => {
        const otpRef = res?.data?.data?.otP_Ref;
        if (otpRef) {
          console.log('=====================================');
          console.log('OTP وصل يا بطل! (Web API)');
          console.log('الكود هو:', otpRef);
          console.log('=====================================');
        }
      }),
      catchError(err => {
        console.error('فشل إرسال OTP:', err);
        const msg = err.error?.messageAr || err.error?.messageEn || 'فشل إرسال الكود';
        return throwError(() => new Error(msg));
      })
    );
  }

  verifyOtp(identityNo: string, telephone: string, otp: string): Observable<any> {
    const body = {
      identityNo: identityNo.trim(),
      telephone: telephone.trim(),
      otP: otp.trim()
    };

    return this.http.post<any>(`${this.apiUrl}/VerifyOtp`, body).pipe(
      tap(res => {
        const data = res.data.data;
        localStorage.setItem('accessToken', data.token);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userNameAR', data.patient.nameAR || 'المستخدم');
        localStorage.setItem('userNameEN', data.patient.nameEN || 'User');
        localStorage.setItem('userName', data.patient.nameAR || data.patient.nameEN || 'المستخدم');
        localStorage.setItem('nationalId', data.patient.identityNo);
        localStorage.setItem('phone', data.patient.telephone);

        this._isLoggedIn$.next(true);
        console.log('تم تسجيل الدخول بنجاح عبر Web API!');
      }),
      catchError(err => {
        console.error('فشل التحقق من OTP:', err);
        const msg = err.error?.messageAr || err.error?.messageEn || 'رمز التحقق غير صحيح';
        return throwError(() => new Error(msg));
      })
    );
  }

  refreshAccessToken(): Observable<any> {
    const body = {
      accessToken: this.accessToken!,
      refreshToken: this.refreshTokenValue!
    };

    return this.http.post<any>(this.config.getAuthEndpoint('refreshToken'), body).pipe(
      tap(res => {
        localStorage.setItem('accessToken', res.data.accessToken);
        localStorage.setItem('refreshToken', res.data.refreshToken);
        console.log('تم تجديد التوكن بنجاح');
      }),
      catchError(err => {
        this.logout();
        return throwError(() => err);
      })
    );
  }

  logout() {
    localStorage.clear();
    this._isLoggedIn$.next(false);
  }
}
