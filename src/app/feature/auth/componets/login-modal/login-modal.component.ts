import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-login-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './login-modal.component.html',
  styleUrls: ['./login-modal.component.css']
})
export class LoginModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() loggedIn = new EventEmitter<void>();

  nationalId = '';
  phone = '';

  constructor(private router: Router) {}

  get isFormValid(): boolean {
    if (!this.nationalId || !this.phone) return false;

    const nationalValid = this.nationalId.length >= 10 && this.nationalId.length <= 14;
    const phoneValid = /^01[0125][0-9]{8}$/.test(this.phone.trim());

    return nationalValid && phoneValid;
  }

  login(): void {
    if (this.isFormValid) {
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userName', 'علاء حسين'); // يمكن ترجمتها يدويًا فقط
      localStorage.setItem('nationalId', this.nationalId);
      localStorage.setItem('phone', this.phone);
      this.loggedIn.emit();
    }
  }

  goToRegister(): void {
    this.close.emit();
    this.router.navigate(['/registerpatient']);
  }
}
