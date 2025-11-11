import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login-modal.component.html',
  styleUrls: ['./login-modal.component.css']
})
export class LoginModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() loggedIn = new EventEmitter<void>();

  identifier = '';           // الرقم القومي أو الموبايل
  loginType: 'national' | 'phone' = 'national';  // النوع الحالي

  constructor(private router: Router) {}

  get isValidIdentifier(): boolean {
    if (this.loginType === 'national') {
      return /^\d{10}$/.test(this.identifier);
    } else {
      return /^\d{11}$/.test(this.identifier);
    }
  }

  login(): void {
    if (this.isValidIdentifier) {
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userName', 'علاء حسين');
      localStorage.setItem('loginMethod', this.loginType);
      localStorage.setItem('identifier', this.identifier);

      this.loggedIn.emit();
    } else {
      alert(
        this.loginType === 'national'
          ? 'الرقم القومي يجب أن يكون 10 أرقام'
          : 'رقم الموبايل يجب أن يكون 11 رقم'
      );
    }
  }

  goToRegister(): void {
    this.close.emit();
    this.router.navigate(['/registerpatient']);
  }
}
