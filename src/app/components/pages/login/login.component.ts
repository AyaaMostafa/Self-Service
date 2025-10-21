import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  nationalId: string = '';

  constructor(private router: Router) {}

  login(form: NgForm) {
    if (form.valid) {
      console.log('تم تسجيل الدخول بنجاح:', this.nationalId);
      this.router.navigateByUrl('/dashboard');
    } else {
      form.control.markAllAsTouched();
      alert('الرجاء إدخال رقم الهوية بشكل صحيح قبل المتابعة');
    }
  }

  Register() {
    this.router.navigateByUrl('/registerpatient');
  }
}
