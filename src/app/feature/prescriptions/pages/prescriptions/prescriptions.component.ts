import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PrescriptionsService } from '../../services/prescriptions.service';
import { PrescriptionsRequest, PrescriptionItem } from '../../model/prescriptions.model';
import { Router } from '@angular/router';
import { TranslationService } from '../../../../core/services/translation.service';

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './prescriptions.component.html',
  styleUrls: ['./prescriptions.component.css']
})
export class PrescriptionsComponent {
  isLoading = false;
  items: PrescriptionItem[] = [];
  currentLang = 'ar';

  model: PrescriptionsRequest = {
    patientId: '',
    respCenterType: 'P',
    fromDate: '',
    toDate: ''
  };

  constructor(
    private service: PrescriptionsService,
    private router: Router,
    private translationService: TranslationService
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });
  }

  sendWebhook(): void {
    if (!this.items || this.items.length === 0) {
      const msg = this.translationService.translate('PRESCRIPTIONS_FORM.NO_RESULTS') || 'No data';
      this.showToast(msg, 'warning');
      return;
    }

    const it = this.items[0];
    const payload = {
      requestNum: it.requestNum,
      transDate: it.transDate,
      patientName: it.patientName,
      doctorEngName: it.doctorEngName || '',
      report_spName: it.report_spName || '',
      rptId: it.rptId || '',
      respCenterEngName: 'PharmacyOrder'
    };

    this.isLoading = true;
    this.service.sendWebhookReport(payload).subscribe({
      next: (resp) => {
        const okMsg = this.translationService.translate('PRESCRIPTIONS.SEND_SUCCESS') || 'Report sent successfully';
        this.showToast(okMsg, 'success');
      },
      error: (err) => {
        console.error(err);
        const errMsg = this.translationService.translate('PRESCRIPTIONS.SEND_FAIL') || 'Failed to send report';
        this.showToast(errMsg, 'warning');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private showToast(message: string, type: 'success' | 'warning' = 'success') {
    const toast = document.createElement('div');
    toast.innerText = message;
    toast.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: ${type === 'success' ? '#4caf50' : '#ff9800'};
      color: white; padding: 16px 28px; border-radius: 10px; font-size: 16px;
      font-weight: 700; z-index: 9999; box-shadow: 0 10px 30px rgba(0,0,0,0.25);
      animation: fade 3s forwards; text-align: center;
    `;
    document.body.appendChild(toast);

    const style = document.createElement('style');
    style.innerHTML = `@keyframes fade { 0%,100% {opacity:0; transform:translate(-50%,-60%)} 15%,85% {opacity:1; transform:translate(-50%,-50%)} }`;
    document.head.appendChild(style);

    setTimeout(() => {
      if (toast.parentNode) document.body.removeChild(toast);
      if (style.parentNode) document.head.removeChild(style);
    }, 3000);
  }

  onSubmit(form: NgForm) {
    if (!form.valid) {
      alert('Please fill required fields');
      return;
    }

    this.isLoading = true;
    this.items = [];

    this.service.fetchPrescriptions(this.model).subscribe({
      next: (resp) => {
        if (resp && resp.code === 200) {
          this.items = resp.data || [];
        } else if (resp) {
          alert(resp.error_message || 'API returned an error');
        } else {
          alert('Failed to fetch prescriptions');
        }
      },
      error: (err) => {
        console.error(err);
        alert('Network or server error');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
