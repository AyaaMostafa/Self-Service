import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { SickLeaveService } from '../../services/sick-leave.service';
import { MedicalDocumentData } from '../../model/sick-leave.model';
import { TranslationService } from '../../../../core/services/translation.service';

@Component({
  selector: 'app-create-request',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './create-request.component.html',
  styleUrls: ['./create-request.component.css']
})
export class CreateRequestComponent implements OnInit {
  requestForm: FormGroup;
  selectedDocument: MedicalDocumentData | null = null;
  isSubmittingPdf = false;
  isSubmittingSeha = false;
  errorMessage = '';
  successMessage = '';
  currentLang = 'ar';
  patientName = '';

  constructor(
    private fb: FormBuilder,
    private sickLeaveService: SickLeaveService,
    private router: Router,
    private translationService: TranslationService
  ) {
    this.requestForm = this.createForm();
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      this.updatePatientName();
    });
  }

  ngOnInit(): void {
    // Load document data from sessionStorage
    const documentData = sessionStorage.getItem('selectedDocument');
    if (documentData) {
      this.selectedDocument = JSON.parse(documentData);
      this.loadDocumentData();
    }
    
    // Load user data from localStorage
    this.loadUserData();
    
    // Load patient name based on current language
    this.updatePatientName();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      trnCodeCol: [''],
      regDate: [''],
      idNumber: ['', Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      phone: ['', Validators.required],
      dob: ['', Validators.required],
      jobTitle: ['', Validators.required],
      workLocation: ['', Validators.required],
      lang: ['ar']
    });
  }

  private loadDocumentData(): void {
    if (this.selectedDocument) {
      this.requestForm.patchValue({
        trnCodeCol: this.selectedDocument.trnCodeCol || '',
        regDate: this.selectedDocument.regDate || ''
      });
      
      console.log('📋 Loaded document data:', this.selectedDocument);
    }
  }

  private loadUserData(): void {
    // Get data from localStorage
    const identityNo = localStorage.getItem('identityNo') || '';
    const userNameAR = localStorage.getItem('userNameAR') || '';
    const phone = localStorage.getItem('phone') || '';

    // Split name into first and last
    const nameParts = userNameAR.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Pre-fill the form
    this.requestForm.patchValue({
      idNumber: identityNo,
      firstName: firstName,
      lastName: lastName,
      phone: phone,
      lang: 'ar'
    });

    console.log('👤 Loaded user data from localStorage');
  }

  onSubmitPDF(): void {
    if (this.requestForm.invalid) {
      this.errorMessage = this.translationService.translate('CREATE_SICK_LEAVE.ERROR_FILL_FIELDS');
      this.markFormGroupTouched(this.requestForm);
      return;
    }

    this.isSubmittingPdf = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValue = this.requestForm.value;
    
    // Format DOB from YYYY-MM-DD to MM/DD/YYYY
    let formattedDob = formValue.dob;
    if (formValue.dob && formValue.dob.includes('-')) {
      const dobParts = formValue.dob.split('-');
      if (dobParts.length === 3) {
        formattedDob = `${dobParts[1]}/${dobParts[2]}/${dobParts[0]}`;
      }
    }

    // Use trnCodeCol from selected document or generate new one
    const trnCode = formValue.trnCodeCol || Date.now().toString();

    // Build webhook request body matching the API format
    const webhookRequest = {
      IdNumber: formValue.idNumber,
      FirstName: formValue.firstName,
      LastName: formValue.lastName,
      WorkLocation: formValue.workLocation,
      JobTitle: formValue.jobTitle,
      Type: "1", // PDF
      DOB: formattedDob,
      MobileNO: formValue.phone,
      Lang: "ar",
      trnCodeCol: trnCode
    };

    console.log('📤 Submitting PDF request:', webhookRequest);

    // Call the webhook API with complete request data
    this.sickLeaveService.callSickLeaveWebhookWithData(webhookRequest)
      .subscribe({
        next: (response) => {
          console.log('✅ PDF request successful:', response);
          this.successMessage = this.translationService.translate('CREATE_SICK_LEAVE.SUCCESS');
          this.isSubmittingPdf = false;
          
          setTimeout(() => {
            this.goBack();
          }, 2000);
        },
        error: (error) => {
          console.error('❌ PDF request failed:', error);
          this.errorMessage = error || this.translationService.translate('CREATE_SICK_LEAVE.ERROR_FILL_FIELDS');
          this.isSubmittingPdf = false;
        }
      });
  }

  onSubmitSeha(): void {
    if (this.requestForm.invalid) {
      this.errorMessage = this.translationService.translate('CREATE_SICK_LEAVE.ERROR_FILL_FIELDS');
      this.markFormGroupTouched(this.requestForm);
      return;
    }

    this.isSubmittingSeha = true;
    this.errorMessage = '';
    this.successMessage = '';

    const formValue = this.requestForm.value;
    
    // Format DOB from YYYY-MM-DD to MM/DD/YYYY
    let formattedDob = formValue.dob;
    if (formValue.dob && formValue.dob.includes('-')) {
      const dobParts = formValue.dob.split('-');
      if (dobParts.length === 3) {
        formattedDob = `${dobParts[1]}/${dobParts[2]}/${dobParts[0]}`;
      }
    }

    // Use trnCodeCol from selected document or generate new one
    const trnCode = formValue.trnCodeCol || Date.now().toString();

    // Build webhook request body
    const webhookRequest = {
      IdNumber: formValue.idNumber,
      FirstName: formValue.firstName,
      LastName: formValue.lastName,
      WorkLocation: formValue.workLocation,
      JobTitle: formValue.jobTitle,
      Type: "2", // Sehaty
      DOB: formattedDob,
      MobileNO: formValue.phone,
      Lang: "ar",
      trnCodeCol: trnCode
    };

    console.log('📤 Submitting SEHA request:', webhookRequest);

    // Call the webhook API with complete request data
    this.sickLeaveService.callSickLeaveWebhookWithData(webhookRequest)
      .subscribe({
        next: (response) => {
          console.log('✅ SEHA request successful:', response);
          this.successMessage = this.translationService.translate('CREATE_SICK_LEAVE.SUCCESS');
          this.isSubmittingSeha = false;
          
          setTimeout(() => {
            this.goBack();
          }, 2000);
        },
        error: (error) => {
          console.error('❌ SEHA request failed:', error);
          this.errorMessage = error || this.translationService.translate('CREATE_SICK_LEAVE.ERROR_FILL_FIELDS');
          this.isSubmittingSeha = false;
        }
      });
  }

  goBack(): void {
    // Clear sessionStorage
    sessionStorage.removeItem('selectedDocument');
    // Navigate back to sick leave list (note: route is case-sensitive)
    this.router.navigate(['/SickLeave']);
  }

  updatePatientName(): void {
    if (this.currentLang === 'ar') {
      this.patientName = localStorage.getItem('userNameAR') || 'المريض';
    } else {
      this.patientName = localStorage.getItem('userNameEN') || 'Patient';
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}
