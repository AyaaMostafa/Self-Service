import { Component } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../core/services/translation.service';
import { CarouselComponent } from '../../../../core/components/carousel/carousel.component';

@Component({
  selector: 'app-reports-category',
  standalone: true,
  imports: [TranslateModule, CarouselComponent],
  templateUrl: './reports-category.component.html',
  styleUrls: ['./reports-category.component.css']
})
export class ReportsCategoryComponent {
  currentLang = 'ar';

  constructor(
    private location: Location,
    private router: Router,
    private translationService: TranslationService
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
    });
  }

  goBack() {
    this.location.back();
  }

  goToLabReports() {
    this.router.navigate(['/medicalreports/lab']);
  }

  goToRadiologyReports() {
    this.router.navigate(['/medicalreports/radiology']);
  }
}
