import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SickLeaveService } from '../../services/sick-leave.service';
import { MedicalDocumentData } from '../../model/sick-leave.model';

@Component({
  selector: 'app-create-request',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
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

  constructor(
    private fb: FormBuilder,
    private sickLeaveService: SickLeaveService,
    private router: Router
  ) {
    this.requestForm = this.createForm();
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
      this.errorMessage = 'يرجى ملء جميع الحقول المطلوبة';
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
          this.successMessage = 'تم إرسال طلب PDF بنجاح';
          this.isSubmittingPdf = false;
          
          setTimeout(() => {
            this.goBack();
          }, 2000);
        },
        error: (error) => {
          console.error('❌ PDF request failed:', error);
          this.errorMessage = 'فشل في إرسال طلب PDF. يرجى المحاولة مرة أخرى.';
          this.isSubmittingPdf = false;
        }
      });
  }

  onSubmitSeha(): void {
    if (this.requestForm.invalid) {
      this.errorMessage = 'يرجى ملء جميع الحقول المطلوبة';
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
          this.successMessage = 'تم إرسال الطلب إلى صحة بنجاح';
          this.isSubmittingSeha = false;
          
          setTimeout(() => {
            this.goBack();
          }, 2000);
        },
        error: (error) => {
          console.error('❌ SEHA request failed:', error);
          this.errorMessage = 'فشل في إرسال الطلب إلى صحة. يرجى المحاولة مرة أخرى.';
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

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }
}
