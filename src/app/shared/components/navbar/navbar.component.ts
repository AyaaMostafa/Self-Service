   import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../core/services/translation.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent {
  currentLang: string;

  constructor(private translationService: TranslationService) {
    this.currentLang = this.translationService.getCurrentLang();
    // الاشتراك لتحديث الـ UI عند تغيير اللغة
    this.translationService.currentLang$.subscribe(lang => this.currentLang = lang);
  } 

  switchLang(lang: string) {
    this.translationService.setLang(lang); // ✅ تصحيح هنا
  }
}
