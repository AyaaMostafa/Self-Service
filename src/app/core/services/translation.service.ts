import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {

  // observable لمتابعة اللغة الحالية
  public currentLang$ = new BehaviorSubject<string>('en');

  constructor(private translateService: TranslateService) {
    const initialLang = this.getSavedLang() || 'en';
    this.setLang(initialLang);
  }

  // دالة عامة لترجمة النصوص
  public translate(key: string): string {
    return this.translateService.instant(key);
  }

  // دالة لتغيير اللغة
  public setLang(lang: string) {
    this.translateService.setDefaultLang(lang);
    this.translateService.use(lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.lang = lang;
    localStorage.setItem('lang', lang);
    this.currentLang$.next(lang);
  }

  // دالة لإرجاع اللغة الحالية
  public getCurrentLang(): string {
    return this.currentLang$.value;
  }

  // دالة للحصول على اللغة المحفوظة
  private getSavedLang(): string | null {
    return localStorage.getItem('lang');
  }
}
