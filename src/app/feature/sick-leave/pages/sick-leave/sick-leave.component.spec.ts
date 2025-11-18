import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Location } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../core/services/translation.service';

@Component({
  selector: 'app-sick-leave',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './sick-leave.component.html',
  styleUrls: ['./sick-leave.component.css']
})
export class SickLeaveComponent {
  currentLang: string;

  model = {
    startDate: '',
    endDate: '',
    reason: '',
    doctor: '',
    pdfFile: null as File | null
  };

  constructor(private location: Location, private translationService: TranslationService) {
    this.currentLang = this.translationService.getCurrentLang();

    // الاشتراك لأي تغيير في اللغة
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });
  }

  goBack() {
    this.location.back();
  }

  switchLang(lang: string) {
    this.translationService.setLang(lang); // كل الـ Components تتأثر
  }

  onFileSelected(event: any) {
    this.model.pdfFile = event.target.files[0] ?? null;
  }

  onSubmit(form: NgForm) {
    if (form.valid) {
      alert(this.translationService.translate('SICKLEAVE.SUCCESS_MSG'));
      form.resetForm();
    }
  }
}
