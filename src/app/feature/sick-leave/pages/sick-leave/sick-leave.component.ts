import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { TranslateModule } from '@ngx-translate/core';
import { SickLeaveService } from '../../services/sick-leave.service';
import { Doctor, SickLeaveRequest, MedicalDocumentData } from '../../model/sick-leave.model';
import { TranslationService } from '../../../../core/services/translation.service';

@Component({
  selector: 'app-sick-leave',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule
  ],
  templateUrl: './sick-leave.component.html',
  styleUrls: ['./sick-leave.component.css']
})
export class SickLeaveComponent implements OnInit, OnDestroy {
  sickLeaveForm: FormGroup;
  doctors: Doctor[] = [];
  medicalDocuments: MedicalDocumentData[] = [];
  isLoading = false;
  isLoadingDocuments = false;
  isSubmitting = false;
  isGeneratingPdf = false;
  isSendingToSeha = false;
  errorMessage = '';
  successMessage = '';
  showCreateForm = false;
  currentLang = 'ar';
  patientName = '';
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private sickLeaveService: SickLeaveService,
    private router: Router,
    private translationService: TranslationService
  ) {
    this.sickLeaveForm = this.createForm();
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      this.updatePatientName();
    });
  }

  ngOnInit(): void {
    console.log('🔥 SickLeaveComponent ngOnInit called');
    console.log('🔍 localStorage contents:', {
      fileNum: localStorage.getItem('fileNum'),
      accessToken: localStorage.getItem('accessToken') ? 'exists' : 'missing',
      isLoggedIn: localStorage.getItem('isLoggedIn'),
      userNameAR: localStorage.getItem('userNameAR')
    });
    
    // Load patient name based on current language
    this.updatePatientName();
    
    // Load medical documents immediately
    this.loadMedicalDocuments();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      reason: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
      doctorName: ['', [Validators.required]]
    }, { validators: this.dateRangeValidator });
  }

  private dateRangeValidator(group: FormGroup) {
    const fromDate = group.get('fromDate')?.value;
    const toDate = group.get('toDate')?.value;

    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);

      if (from > to) {
        return { dateRangeInvalid: true };
      }
    }

    return null;
  }

  private loadDoctors(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.sickLeaveService.getDoctors()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (doctors) => {
          this.doctors = doctors;
        },
        error: (error) => {
          console.error('Error loading doctors:', error);
          this.errorMessage = 'Failed to load doctors. Please try again later.';
        }
      });
  }

  private loadMedicalDocuments(): void {
    console.log('🚀 Starting loadMedicalDocuments...');
    this.isLoadingDocuments = true;
    this.errorMessage = '';

    // Check if fileNum exists in localStorage
    const fileNum = localStorage.getItem('fileNum');
    console.log('🔍 Debug: fileNum from localStorage:', `"${fileNum}"`);
    
    if (!fileNum || fileNum.trim() === '') {
      this.isLoadingDocuments = false;
      this.errorMessage = 'No patient file number found. Please login first.';
      console.error('⚠️ No fileNum in localStorage. Available keys:', Object.keys(localStorage));
      console.error('⚠️ localStorage fileNum value:', localStorage.getItem('fileNum'));
      return;
    }

    console.log('✅ FileNum found, calling service getMedicalDocuments...');
    this.sickLeaveService.getMedicalDocuments()
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isLoadingDocuments = false;
          console.log('🏁 loadMedicalDocuments finalized');
        })
      )
      .subscribe({
        next: (response) => {
          console.log('✅ Medical documents API response received:', response);
          this.medicalDocuments = response.data || [];
          console.log('📊 Processed medical documents:', this.medicalDocuments);
          if (this.medicalDocuments.length === 0) {
            console.log('📝 No medical documents found for patient');
          } else {
            console.log(`📋 Found ${this.medicalDocuments.length} medical documents`);
          }
        },
        error: (error) => {
          console.error('❌ Error in loadMedicalDocuments subscribe:', error);
          this.errorMessage = `Failed to load sick leave records: ${error.message || error || 'Unknown error'}`;
          console.error('🔧 Full error object:', error);
        }
      });
  }

  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    if (this.showCreateForm && this.doctors.length === 0) {
      this.loadDoctors();
    }
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  }

  // Handle card click to navigate to create request page
  onCardClick(document?: any): void {
    console.log('📜 Card clicked, navigating to create request page');
    if (document) {
      console.log('📝 Document data:', document);
      // Store document data in sessionStorage
      sessionStorage.setItem('selectedDocument', JSON.stringify(document));
    }
    
    // Navigate to create request page (note: route is case-sensitive - SickLeave not sick-leave)
    this.router.navigate(['/SickLeave/create']);
    console.log('🚀 Navigation triggered to /SickLeave/create');
  }

  // Navigate back to dashboard
  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  updatePatientName(): void {
    if (this.currentLang === 'ar') {
      this.patientName = localStorage.getItem('userNameAR') || 'المريض';
    } else {
      this.patientName = localStorage.getItem('userNameEN') || 'Patient';
    }
  }

  // Manual retry method for debugging
  retryLoadMedicalDocuments(): void {
    console.log('🔄 Manual retry requested by user');
    this.loadMedicalDocuments();
  }

  onSubmit(): void {
    if (this.sickLeaveForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';
      this.successMessage = '';

      const formValue = this.sickLeaveForm.value;

      const request: SickLeaveRequest = {
        fromDate: formValue.fromDate,
        toDate: formValue.toDate,
        reason: formValue.reason.trim(),
        doctorName: formValue.doctorName,
      };

      this.sickLeaveService.submitSickLeaveRequest(request)
        .pipe(
          takeUntil(this.destroy$),
          finalize(() => this.isSubmitting = false)
        )
        .subscribe({
          next: (response) => {
            this.successMessage = 'Sick leave request submitted successfully!';
            this.sickLeaveForm.reset();
            console.log('Sick leave request submitted:', response);
          },
          error: (error) => {
            console.error('Error submitting sick leave request:', error);
            this.errorMessage = 'Failed to submit sick leave request. Please try again.';
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.sickLeaveForm.controls).forEach(key => {
      const control = this.sickLeaveForm.get(key);
      control?.markAsTouched();
    });
  }

  get fromDate() { return this.sickLeaveForm.get('fromDate'); }
  get toDate() { return this.sickLeaveForm.get('toDate'); }
  get reason() { return this.sickLeaveForm.get('reason'); }
  get doctorName() { return this.sickLeaveForm.get('doctorName'); }

  private getSelectedDoctorEngName(displayName: string): string {
    const doctor = this.doctors.find(d => d.displayName === displayName);
    return doctor?.engName || '';
  }

  private getSelectedDoctorArbName(displayName: string): string {
    const doctor = this.doctors.find(d => d.displayName === displayName);
    return doctor?.arbName || '';
  }

  getErrorMessage(controlName: string): string {
    const control = this.sickLeaveForm.get(controlName);

    if (control?.hasError('required')) {
      return `${controlName.charAt(0).toUpperCase() + controlName.slice(1)} is required`;
    }

    if (controlName === 'reason') {
      if (control?.hasError('minlength')) {
        return 'Reason must be at least 10 characters long';
      }
      if (control?.hasError('maxlength')) {
        return 'Reason cannot exceed 500 characters';
      }
    }

    if (this.sickLeaveForm.hasError('dateRangeInvalid')) {
      return 'To date must be after from date';
    }

    return '';
  }

  isFieldInvalid(controlName: string): boolean {
    const control = this.sickLeaveForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  generatePdf(): void {
    if (this.sickLeaveForm.valid) {
      this.isGeneratingPdf = true;
      this.errorMessage = '';
      this.successMessage = '';

      const formValue = this.sickLeaveForm.value;

      const request: SickLeaveRequest = {
        fromDate: formValue.fromDate,
        toDate: formValue.toDate,
        reason: formValue.reason.trim(),
        doctorName: formValue.doctorName,
      };

      // Call webhook API with Type "1" for PDF
      this.sickLeaveService.callSickLeaveWebhook(request, '1')
        .pipe(
          takeUntil(this.destroy$),
          finalize(() => this.isGeneratingPdf = false)
        )
        .subscribe({
          next: (response) => {
            this.successMessage = 'PDF request sent successfully! Check your downloads folder.';
            this.loadMedicalDocuments(); // Reload documents to show new record
            console.log('PDF webhook response:', response);
          },
          error: (error) => {
            console.error('Error calling PDF webhook:', error);
            this.errorMessage = 'Failed to generate PDF. Please try again.';
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }

  sendToSeha(): void {
    if (this.sickLeaveForm.valid) {
      this.isSendingToSeha = true;
      this.errorMessage = '';
      this.successMessage = '';

      const formValue = this.sickLeaveForm.value;

      const request: SickLeaveRequest = {
        fromDate: formValue.fromDate,
        toDate: formValue.toDate,
        reason: formValue.reason.trim(),
        doctorName: formValue.doctorName,
      };

      // Call webhook API with Type "2" for Sehaty
      this.sickLeaveService.callSickLeaveWebhook(request, '2')
        .pipe(
          takeUntil(this.destroy$),
          finalize(() => this.isSendingToSeha = false)
        )
        .subscribe({
          next: (response) => {
            this.successMessage = 'Sick leave request sent to SEHA successfully! Reference ID: SL' + Date.now();
            this.sickLeaveForm.reset();
            this.loadMedicalDocuments(); // Reload documents to show new record
            console.log('SEHA webhook response:', response);
          },
          error: (error) => {
            console.error('Error calling SEHA webhook:', error);
            this.errorMessage = 'Failed to send to SEHA. Please try again.';
          }
        });
    } else {
      this.markFormGroupTouched();
    }
  }
}
