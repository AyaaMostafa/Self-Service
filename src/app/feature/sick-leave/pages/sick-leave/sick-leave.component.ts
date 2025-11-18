import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Location } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../core/services/translation.service';
import { SickLeaveService } from '../../services/sick-leave.service';
import { SickLeaveRequest } from '../../model/sick-leave.model';

@Component({
  selector: 'app-sick-leave',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './sick-leave.component.html',
  styleUrls: ['./sick-leave.component.css']
})
export class SickLeaveComponent {

  currentLang: string;
  isSubmitting = false;
  userProfile: any = null;

  model: SickLeaveRequest = {
    startDate: '',
    endDate: '',
    reason: '',
    doctor: '',
    pdfFile: null
  };

  constructor(
    private location: Location, 
    private translationService: TranslationService,
    private sickLeaveService: SickLeaveService
  ) {
    // قراءة اللغة الحالية
    this.currentLang = this.translationService.getCurrentLang();

    // الاشتراك لأي تغيير في اللغة
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      // تغيير الاتجاه لكل الصفحة
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });

    // Load user profile data
    this.loadUserProfile();
  }

  loadUserProfile() {
    this.sickLeaveService.getUserProfile().subscribe({
      next: (profile) => {
        this.userProfile = profile;
        console.log('User profile loaded:', profile);
      },
      error: (error) => {
        console.error('Failed to load user profile:', error);
      }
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
      // Validate dates before submission
      const dateValidation = this.sickLeaveService.validateDates(
        this.model.startDate, 
        this.model.endDate
      );
      
      if (!dateValidation.isValid) {
        alert(dateValidation.error);
        return;
      }

      this.isSubmitting = true;
      
      // Get user profile and submit the request
      this.sickLeaveService.submitSickLeaveRequest(this.model, this.userProfile).subscribe({
        next: (response) => {
          if (response.success) {
            console.log('Form submitted successfully:', response);
            alert(this.translationService.translate('SICKLEAVE.SUCCESS_MSG') || 'تم إرسال طلب الإجازة المرضية بنجاح');
            form.resetForm();
            this.model = {
              startDate: '',
              endDate: '',
              reason: '',
              doctor: '',
              pdfFile: null
            };
          } else {
            console.error('Submission failed:', response);
            alert(response.message || this.translationService.translate('SICKLEAVE.ERROR_MSG') || 'حدث خطأ أثناء إرسال الطلب');
          }
        },
        error: (error) => {
          console.error('Submission failed:', error);
          alert(this.translationService.translate('SICKLEAVE.ERROR_MSG') || 'حدث خطأ أثناء إرسال الطلب');
        },
        complete: () => {
          this.isSubmitting = false;
        }
      });
    } else {
      console.log('Form invalid');
      alert(this.translationService.translate('SICKLEAVE.FORM_INVALID') || 'Please fill all required fields');
    }
  }
}
