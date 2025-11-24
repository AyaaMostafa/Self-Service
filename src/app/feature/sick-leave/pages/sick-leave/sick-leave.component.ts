import { Component, OnInit, OnDestroy } from '@angular/core';  // Basic Angular component features
import { CommonModule } from '@angular/common';  // For *ngIf, *ngFor directives
import { ReactiveFormsModule } from '@angular/forms';  // For reactive forms
import { FormBuilder, FormGroup, Validators } from '@angular/forms';  // For creating and validating forms
import { Subject } from 'rxjs';  // For managing subscriptions and preventing memory leaks
import { takeUntil, finalize } from 'rxjs/operators';  // For controlling when to stop listening to API calls
import { SickLeaveService } from '../../services/sick-leave.service';  // Our service for API calls
import { Doctor, SickLeaveRequest } from '../../model/sick-leave.model';  // Our data models

// @Component decorator tells Angular this is a component and provides configuration
@Component({
  selector: 'app-sick-leave',  // HTML tag name: <app-sick-leave></app-sick-leave>
  standalone: true,  // NEW: This makes it a standalone component (modern Angular approach)
  // imports: List the Angular modules this standalone component needs
  imports: [
    CommonModule,        // For *ngIf, *ngFor, pipes
    ReactiveFormsModule  // For reactive forms ([formGroup], formControlName, etc.)
  ],
  templateUrl: './sick-leave.component.html',  // Path to the HTML template
  styleUrls: ['./sick-leave.component.css']    // Path to the CSS styles
})
// OnInit = runs code when component starts, OnDestroy = runs code when component is destroyed
export class SickLeaveComponent implements OnInit, OnDestroy {
  // Class properties (variables that belong to this component)
  sickLeaveForm: FormGroup;        // The reactive form that handles user input
  doctors: Doctor[] = [];          // Array to store the list of doctors from API
  isLoading = false;               // Boolean to show/hide loading spinner when fetching doctors
  isSubmitting = false;            // Boolean to show/hide loading state when submitting form
  errorMessage = '';               // String to display error messages to user
  successMessage = '';             // String to display success messages to user
  private destroy$ = new Subject<void>();  // Used to clean up subscriptions when component is destroyed

  // Constructor runs when the component is created
  constructor(
    private fb: FormBuilder,              // Angular service for building reactive forms
    private sickLeaveService: SickLeaveService  // Our custom service for API operations
  ) {
    // Create the form immediately when component is constructed
    this.sickLeaveForm = this.createForm();
  }

  // ngOnInit is called after Angular creates the component and sets up the data binding
  // This is where we put initialization code that needs the component to be ready
  ngOnInit(): void {
    this.loadDoctors();  // Start loading the doctors list from API
  }

  // ngOnDestroy is called when Angular is about to destroy the component
  // We use this to clean up and prevent memory leaks
  ngOnDestroy(): void {
    this.destroy$.next();      // Tell all subscriptions to stop
    this.destroy$.complete();  // Clean up the Subject itself
  }

  // Private method to create our reactive form with validation rules
  private createForm(): FormGroup {
    // FormBuilder creates a FormGroup with form controls and their validation rules
    return this.fb.group({
      // Each property defines a form field with [initial value, validation rules]
      fromDate: ['', [Validators.required]],  // Required field, starts empty
      toDate: ['', [Validators.required]],    // Required field, starts empty
      reason: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],  // Required, 10-500 chars
      doctorName: ['', [Validators.required]]   // Changed from doctorId to doctorName for new API
    }, { validators: this.dateRangeValidator });  // Add custom validator for the whole form
  }

  // Custom validator function to check if 'to date' is after 'from date'
  // This function receives the entire form group and checks multiple fields together
  private dateRangeValidator(group: FormGroup) {
    const fromDate = group.get('fromDate')?.value;  // Get the 'from date' value
    const toDate = group.get('toDate')?.value;      // Get the 'to date' value
    
    // Only validate if both dates are provided
    if (fromDate && toDate) {
      const from = new Date(fromDate);  // Convert string to Date object
      const to = new Date(toDate);      // Convert string to Date object
      
      // If from date is later than to date, return an error
      if (from > to) {
        return { dateRangeInvalid: true };  // Return error object
      }
    }
    
    return null;  // Return null if validation passes (no error)
  }

  // Private method to load doctors from the API
  private loadDoctors(): void {
    this.isLoading = true;        // Show loading spinner
    this.errorMessage = '';       // Clear any previous error messages
    
    // Call the service to get doctors from API
    this.sickLeaveService.getDoctors()
      .pipe(
        takeUntil(this.destroy$),  // Stop listening if component is destroyed
        finalize(() => this.isLoading = false)  // Always hide loading spinner when done (success or error)
      )
      .subscribe({
        // This runs if the API call succeeds
        next: (doctors) => {
          this.doctors = doctors;  // Store the doctors in our component property
        },
        // This runs if the API call fails
        error: (error) => {
          console.error('Error loading doctors:', error);  // Log error to browser console for debugging
          this.errorMessage = 'Failed to load doctors. Please try again later.';  // Show user-friendly error
        }
      });
  }

  // Method called when user clicks the "Submit" button
  onSubmit(): void {
    // Check if all form fields are valid before submitting
    if (this.sickLeaveForm.valid) {
      this.isSubmitting = true;    // Show loading state on submit button
      this.errorMessage = '';      // Clear any previous error messages
      this.successMessage = '';    // Clear any previous success messages
      
      // Get the values from the form fields
      const formValue = this.sickLeaveForm.value;
      
      // Create a request object with the form data
      const request: SickLeaveRequest = {
        fromDate: formValue.fromDate,
        toDate: formValue.toDate,
        reason: formValue.reason.trim(),           // Remove extra spaces from beginning/end
        doctorName: formValue.doctorName,          // Use doctor name instead of ID
        // Extract English and Arabic names from the selected doctor


      };
      
      // Call the service to submit the request to the server
      this.sickLeaveService.submitSickLeaveRequest(request)
        .pipe(
          takeUntil(this.destroy$),                    // Stop if component is destroyed
          finalize(() => this.isSubmitting = false)    // Always hide loading state when done
        )
        .subscribe({
          // This runs if the submission succeeds
          next: (response) => {
            this.successMessage = 'Sick leave request submitted successfully!';  // Show success message
            this.sickLeaveForm.reset();  // Clear the form fields
            console.log('Sick leave request submitted:', response);  // Log success for debugging
          },
          // This runs if the submission fails
          error: (error) => {
            console.error('Error submitting sick leave request:', error);  // Log error for debugging
            this.errorMessage = 'Failed to submit sick leave request. Please try again.';  // Show user error
          }
        });
    } else {
      // If form is not valid, mark all fields as "touched" so validation errors show
      this.markFormGroupTouched();
    }
  }

  // Private method to mark all form fields as "touched"
  // This makes validation error messages appear for fields that haven't been clicked yet
  private markFormGroupTouched(): void {
    // Loop through all form controls (fields)
    Object.keys(this.sickLeaveForm.controls).forEach(key => {
      const control = this.sickLeaveForm.get(key);  // Get each form control
      control?.markAsTouched();  // Mark it as touched to show validation errors
    });
  }

  // Getter methods - these provide easy access to form controls in the HTML template
  // Instead of writing this.sickLeaveForm.get('fromDate') in the template, we can use this.fromDate
  get fromDate() { return this.sickLeaveForm.get('fromDate'); }
  get toDate() { return this.sickLeaveForm.get('toDate'); }
  get reason() { return this.sickLeaveForm.get('reason'); }
  get doctorName() { return this.sickLeaveForm.get('doctorName'); }  // Changed from doctorId to doctorName

  // Helper methods to extract doctor names from display name
  private getSelectedDoctorEngName(displayName: string): string {
    const doctor = this.doctors.find(d => d.displayName === displayName);
    return doctor?.engName || '';
  }

  private getSelectedDoctorArbName(displayName: string): string {
    const doctor = this.doctors.find(d => d.displayName === displayName);
    return doctor?.arbName || '';
  }

  // Helper method to get user-friendly error messages for form validation
  // Takes a field name and returns the appropriate error message to display
  getErrorMessage(controlName: string): string {
    const control = this.sickLeaveForm.get(controlName);  // Get the specific form control
    
    // Check if field is required and empty
    if (control?.hasError('required')) {
      // Capitalize the first letter of the field name and add "is required"
      return `${controlName.charAt(0).toUpperCase() + controlName.slice(1)} is required`;
    }
    
    // Special validation messages for the reason field
    if (controlName === 'reason') {
      if (control?.hasError('minlength')) {
        return 'Reason must be at least 10 characters long';
      }
      if (control?.hasError('maxlength')) {
        return 'Reason cannot exceed 500 characters';
      }
    }
    
    // Check for date range validation error (custom validator)
    if (this.sickLeaveForm.hasError('dateRangeInvalid')) {
      return 'To date must be after from date';
    }
    
    return '';  // Return empty string if no errors
  }

  // Helper method to check if a field should show error styling
  // Returns true if the field has errors and the user has interacted with it
  isFieldInvalid(controlName: string): boolean {
    const control = this.sickLeaveForm.get(controlName);
    // Field is invalid if: it has errors AND (user has typed in it OR clicked on it)
    return !!(control && control.invalid && (control.dirty || control.touched));
  }
}
