import { CommonModule, Location } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register-patient',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './register-patient.component.html',
  styleUrl: './register-patient.component.css'
})
export class RegisterPatientComponent {
 registerForm: FormGroup;

  idTypes = ['الهوية الوطنية', 'الإقامة', 'جواز السفر'];
  genders = ['ذكر', 'أنثى'];

  constructor(private fb: FormBuilder, 
    private router: Router,
    private location: Location
  ) {
    this.registerForm = this.fb.group({
      idType: ['', Validators.required],
      idNumber: ['', [Validators.required, Validators.minLength(10)]],
      fullName: ['', Validators.required],
      gender: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern(/^00966\d{8}$/)]]
    });
  }

  onSubmit() {
  if (this.registerForm.valid) {
    console.log('بيانات التسجيل:', this.registerForm.value);
    alert('تم تسجيل الملف الطبي بنجاح ✅');
    this.router.navigateByUrl('/dashboard'); 
    this.registerForm.reset();
  } else {
    this.registerForm.markAllAsTouched();
  }
}

  goHome(){
    this.router.navigateByUrl('/dashboard');
  }
  goBack(){
        this.location.back();
  }
}
