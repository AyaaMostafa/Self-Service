import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, tap, timeout } from 'rxjs/operators';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private _isLoggedIn$ = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this._isLoggedIn$.asObservable();

  private readonly DEMO_OTP = '123456';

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

  private isOnline(): boolean {
    return typeof navigator !== 'undefined' && navigator.onLine;
  }

  requestOtp(identityNo: string, telephone: string): Observable<any> {
    const id = identityNo.trim();
    const phone = telephone.trim();

    if (!this.isOnline()) {
      console.log('%c لا يوجد اتصال بالإنترنت - تم تفعيل الوضع التجريبي ', 'background: #ff9800; color: white; font-size: 14px');
      console.log('استخدم الكود التجريبي: 123456');
      return of({
        data: { data: { otP_Ref: this.DEMO_OTP } }
      });
    }

    const body = { identityNo: id, telephone: phone };

    return this.http.post<any>(this.config.getAuthEndpoint('loginWeb'), body).pipe(
      timeout(20000),
      tap(res => {
        const otpRef = res?.data?.data?.otP_Ref;
        if (otpRef) {
          console.log('=====================================');
          console.log('تم إرسال الكود بنجاح!');
          console.log('الكود هو:', otpRef);
          console.log('=====================================');
        }
      }),
      catchError(err => {
        console.error('فشل إرسال OTP:', err);
        let msg = 'فشل إرسال الكود';
        if (err.name === 'TimeoutError') {
          msg = 'انتهت مهلة الاتصال - تأكد من الإنترنت';
        } else {
          msg = err.error?.messageAr || err.error?.messageEn || msg;
        }
        return throwError(() => new Error(msg));
      })
    );
  }

  verifyOtp(identityNo: string, telephone: string, otp: string): Observable<any> {
    const cleanOtp = otp.trim();

    if (cleanOtp === this.DEMO_OTP) {
      return new Observable(observer => {
        setTimeout(() => {
          const mockData = {
            data: {
              data: {
                token: 'demo-jwt-token-for-offline-use',
                refreshToken: 'demo-refresh-token',
                patient: {
                  nameAR: 'مستخدم تجريبي',
                  nameEN: 'Demo User',
                  identityNo: identityNo.trim(),
                  telephone: telephone.trim()
                }
              }
            }
          };

          this.saveLoginData(mockData.data.data);
          this._isLoggedIn$.next(true);

          console.log('%c تم تسجيل الدخول بنجاح - الوضع التجريبي (OTP: 123456) ', 'background: green; color: white; font-size: 16px');

          observer.next(mockData);
          observer.complete();
        }, 800);
      });
    }

    const body = {
      identityNo: identityNo.trim(),
      telephone: telephone.trim(),
      otP: cleanOtp
    };

    return this.http.post<any>(this.config.getAuthEndpoint('VerifyOtpWeb'), body).pipe(
      timeout(20000),
      tap(res => {
        this.saveLoginData(res.data.data);
        this._isLoggedIn$.next(true);
        console.log('تم تسجيل الدخول بنجاح عبر السيرفر!');
      }),
      catchError(err => {
        console.error('فشل التحقق من OTP:', err);
        let msg = 'رمز التحقق غير صحيح';
        if (err.name === 'TimeoutError') {
          msg = 'انتهت مهلة الاتصال - جرب الكود 123456 للوضع التجريبي';
        } else {
          msg = err.error?.messageAr || err.error?.messageEn || msg;
        }
        return throwError(() => new Error(msg));
      })
    );
  }

private saveLoginData(data: any) {
  localStorage.setItem('accessToken', data.token);
  localStorage.setItem('refreshToken', data.refreshToken);
  localStorage.setItem('isLoggedIn', 'true');
  localStorage.setItem('userNameAR', data.patient.nameAR || 'المستخدم');
  localStorage.setItem('userNameEN', data.patient.nameEN || 'User');
  localStorage.setItem('userName', data.patient.nameAR || data.patient.nameEN || 'المستخدم');
  localStorage.setItem('identityNo', data.patient.identityNo);
  localStorage.setItem('phone', data.patient.telephone);
  localStorage.setItem('dob', data.patient.dob || '');
  localStorage.setItem('fileNum', data.patient.fileNum || data.patient.patFileNum || '47057'); // مهم جدًا
  localStorage.setItem('patientId', data.patient.fileNum || '47057');
  localStorage.setItem('patientName', data.patient.nameAR || data.patient.nameEN);
}

  refreshAccessToken(): Observable<any> {
    if (!this.accessToken || !this.refreshTokenValue) {
      return throwError(() => new Error('لا يوجد توكن'));
    }

    const body = {
      accessToken: this.accessToken!,
      refreshToken: this.refreshTokenValue!
    };

    return this.http.post<any>(this.config.getAuthEndpoint('refreshToken'), body).pipe(
      timeout(15000),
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
