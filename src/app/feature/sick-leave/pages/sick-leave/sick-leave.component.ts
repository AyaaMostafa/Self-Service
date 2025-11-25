import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { SickLeaveService } from '../../services/sick-leave.service';
import { Doctor, SickLeaveRequest } from '../../model/sick-leave.model';

@Component({
  selector: 'app-sick-leave',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './sick-leave.component.html',
  styleUrls: ['./sick-leave.component.css']
})
export class SickLeaveComponent implements OnInit, OnDestroy {
  sickLeaveForm: FormGroup;
  doctors: Doctor[] = [];
  isLoading = false;
  isSubmitting = false;
  isGeneratingPdf = false;
  isSendingToSeha = false;
  errorMessage = '';
  successMessage = '';
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private sickLeaveService: SickLeaveService
  ) {
    this.sickLeaveForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadDoctors();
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
