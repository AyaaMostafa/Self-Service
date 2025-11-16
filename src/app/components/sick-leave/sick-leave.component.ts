import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Location } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../core/services/translation.service'; // الخدمة الموحدة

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
    // قراءة اللغة الحالية
    this.currentLang = this.translationService.getCurrentLang();

    // الاشتراك لأي تغيير في اللغة
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      // تغيير الاتجاه لكل الصفحة
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });
  }

  goBack() {
    this.location.back();
  }

  switchLang(lang: string) {
    this.translationService.setLang(lang); // تغيير اللغة مركزياً
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    this.model.pdfFile = file ?? null;
  }

  onSubmit(form: NgForm) {
    if (form.valid) {
      console.log('Form submitted ', this.model);
      alert(this.translationService.translate('SICKLEAVE.SUCCESS_MSG'));
      form.resetForm();
    } else {
      console.log('Form invalid');
    }
  }
}
