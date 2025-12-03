import { Component, EventEmitter, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ConfigService } from '../../../../core/services/config.service';
import { environment } from '../../../../../environments/environment';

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

  private auth = inject(AuthService);
  private config = inject(ConfigService);
  private router = inject(Router);

  nationalId = '';
  phone = '';
  otp = '';
  otpSent = false;
  errorMsg = '';
  loading = false;

  onPhoneInput() {
    let value = this.phone.replace(/[^0-9]/g, '');
    if (value.length > 10) value = value.slice(0, 10);
    this.phone = value;
  }

  private formatPhoneForApi(input: string): string {
    let clean = input.replace(/[^0-9]/g, '');
    return clean;
  }

  get step1Valid(): boolean {
    // national id: exactly 10 digits and must start with 1 or 2
    const idClean = this.nationalId.replace(/[^0-9]/g, '');
    const idValid = /^[12]\d{9}$/.test(idClean);
    // phone: exactly 10 digits and must start with 05
    const phoneClean = this.phone.replace(/[^0-9]/g, '');
    const phoneValid = /^05\d{8}$/.test(phoneClean);
    return idValid && phoneValid;
  }

sendOtp() {
  if (!this.step1Valid || this.loading) return;

  this.loading = true;
  this.errorMsg = '';

  const cleanId = this.nationalId.replace(/[^0-9]/g, '').trim();
  const phoneForApi = this.formatPhoneForApi(this.phone);

  this.auth.requestOtp(cleanId, phoneForApi).subscribe({
    next: () => {
      this.otpSent = true;
      this.loading = false;
      this.otp = '';
    },
    error: (err: any) => {
      this.loading = false;
      this.errorMsg = err.message || 'فشل إرسال الكود، تأكد من الرقم أو الهوية';
    }
  });
}

  verifyOtp() {
    if (this.otp.trim().length < 4 || this.loading) return;

    this.loading = true;
    this.errorMsg = '';

    const cleanId = this.nationalId.trim();
    const phoneForApi = this.formatPhoneForApi(this.phone);

    this.auth.verifyOtp(cleanId, phoneForApi, this.otp.trim()).subscribe({
      next: () => {
        this.loading = false;
        this.loggedIn.emit();
        this.close.emit();
      },
      error: (err: any) => {
        this.loading = false;
        this.errorMsg = err.message || 'الكود غير صحيح';
      }
    });
  }

  goToRegister() {
    this.close.emit();
    this.router.navigate(['/registerpatient']);
  }

  backToStep1() {
    this.otpSent = false;
    this.otp = '';
    this.errorMsg = '';
  }
}
