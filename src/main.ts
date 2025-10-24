import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideRouter } from '@angular/router';
import { routes } from './app/app.routes';
import { importProvidersFrom } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

// ✅ مكتبات الترجمة الحديثة
import { TranslateModule } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),

    importProvidersFrom(
      CommonModule,
      FormsModule,
      HttpClientModule,
      TranslateModule.forRoot({
        fallbackLang: 'en' // ✅ بديل defaultLanguage/useDefaultLang
      })
    ),

    // ✅ هذا هو مزود التحميل الجديد في الإصدار 17
    provideTranslateHttpLoader()
  ]
}).catch(err => console.error(err));
