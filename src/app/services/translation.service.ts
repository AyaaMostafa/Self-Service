import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {

  // observable لمتابعة اللغة الحالية
  public currentLang$ = new BehaviorSubject<string>('ar');

  constructor(private translateService: TranslateService) {
    this.translateService.setDefaultLang('ar');
    this.translateService.use('ar');
  }

  // دالة عامة لترجمة النصوص
  public translate(key: string): string {
    return this.translateService.instant(key);
  }

  // دالة لتغيير اللغة
  public setLang(lang: string) {
    this.translateService.use(lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    this.currentLang$.next(lang);
  }

  // دالة لإرجاع اللغة الحالية
  public getCurrentLang(): string {
    return this.currentLang$.value;
  }
}
