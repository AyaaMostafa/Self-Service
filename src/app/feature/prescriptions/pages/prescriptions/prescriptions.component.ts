import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PrescriptionsService } from '../../services/prescriptions.service';
import { PrescriptionsRequest, PrescriptionItem } from '../../model/prescriptions.model';
import { Router } from '@angular/router';
import { TranslationService } from '../../../../core/services/translation.service';
import { AuthService } from '../../../../core/services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './prescriptions.component.html',
  styleUrls: ['./prescriptions.component.css']
})
export class PrescriptionsComponent implements OnInit {
  isLoading = false;
  items: PrescriptionItem[] = [];
  currentLang = 'ar';
  patientName = '';

  model: PrescriptionsRequest = {
    patientId: '',
    respCenterType: 'P',
    fromDate: '',
    toDate: ''
  };

  constructor(
    private service: PrescriptionsService,
    private router: Router,
    private translationService: TranslationService,
    private auth: AuthService
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });

    this.readStoredPatientInfo();

    this.auth.isLoggedIn$.subscribe(logged => {
      if (logged) {
        this.readStoredPatientInfo();
      }
    });
  }

  ngOnInit(): void {
    const today = this.getTodayForInput();
    if (!this.model.fromDate) this.model.fromDate = today;
    if (!this.model.toDate) this.model.toDate = today;

    this.loadPrescriptions();
  }

  private readStoredPatientInfo(): void {
    try {
      // Use pId as primary patient identifier, with fallback to fileNum and doid
      const pId = localStorage.getItem('pId') || '';
      const fileNum = localStorage.getItem('fileNum') || '';
      const doid = localStorage.getItem('doid') || '';
      const name = localStorage.getItem('userNameAR') || localStorage.getItem('userName') || localStorage.getItem('userNameEN') || localStorage.getItem('patientName') || '';
      
      if (pId) {
        this.model.patientId = pId;
      } else if (fileNum) {
        this.model.patientId = fileNum;
      } else if (doid) {
        this.model.patientId = doid;
      }
      
      if (name) this.patientName = name;
      
      console.log('[PrescriptionsComponent] Patient info loaded:', {
        patientId: this.model.patientId,
        patientName: this.patientName
      });
    } catch (e) {
      // ignore
    }
  }


  getTodayForInput(): string {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  sendWebhookFor(item: PrescriptionItem): void {
    if (!item) {
      const msg = this.translationService.translate('PRESCRIPTIONS_FORM.NO_RESULTS') || 'No data';
      this.showAlert(msg, 'warning');
      return;
    }

    const payload = {
      requestNum: item.requestNum,
      transDate: item.transDate,
      patientName: item.patientName,
      doctorEngName: item.doctorEngName || '',
      report_spName: item.report_spName || '',
      rptId: item.rptId || '',
      respCenterEngName: 'PharmacyOrder'
    };

    this.isLoading = true;
    this.service.sendWebhookReport(payload).subscribe({
      next: (resp: any) => {
        if (resp?.status === 200 || resp?.code === 200 || resp?.success === true || resp === true || resp === 'OK') {
          const okMsg = this.translationService.translate('PRESCRIPTIONS.SEND_SUCCESS') || 'Report sent successfully';
          this.showAlert(okMsg, 'success');
        } else {
          const err = resp?.message || resp?.error_message || this.translationService.translate('PRESCRIPTIONS.SEND_FAIL') || 'Failed to send report';
          this.showAlert(err, 'error');
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        const errMsg = this.translationService.translate('PRESCRIPTIONS.SEND_FAIL') || 'Failed to send report';
        this.showAlert(errMsg, 'error');
        this.isLoading = false;
      }
    });
  }

  private showAlert(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info'): void {
    Swal.fire({
      icon: type,
      title: message,
      toast: true,
      position: 'top',
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true
    });
  }



  private loadPrescriptions(): void {
    this.isLoading = true;
    this.items = [];

    const payload: PrescriptionsRequest = {
      ...this.model,
      fromDate: this.normalizeDateForBackend(this.model.fromDate),
      toDate: this.normalizeDateForBackend(this.model.toDate)
    };

    this.service.fetchPrescriptions(payload).subscribe({
      next: (resp) => {
        if (resp && (resp as any).code === 200) {
          const data = (resp as any).data || [];
          if (Array.isArray(data) && data.length === 0) {
            this.items = [];
            this.isLoading = false;
            return;
          }
          this.items = data;
        } else if (resp) {
          const errMsg = (resp as any).error_message || this.translationService.translate('PRESCRIPTIONS.FETCH_FAIL') || 'API returned an error';
          this.showAlert(errMsg, 'error');
        } else {
          const noDataMsg = this.translationService.translate('PRESCRIPTIONS_FORM.NO_RESULTS') || 'No data';
          this.showAlert(noDataMsg, 'info');
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error(err);
        const errMsg = this.translationService.translate('PRESCRIPTIONS.NETWORK_ERROR') || 'Network or server error';
        this.showAlert(errMsg, 'error');
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  private normalizeDateForBackend(dateStr: string): string {
    if (!dateStr) return '';
    // If the incoming string already looks like YYYY-MM-DD, return it trimmed
    const isoLike = /^\d{4}-\d{2}-\d{2}$/;
    if (isoLike.test(dateStr)) return dateStr;

    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  private isDateRangeValid(): boolean {
    if (!this.model.fromDate || !this.model.toDate) return false;

    const from = new Date(this.model.fromDate);
    const to = new Date(this.model.toDate);
    const today = new Date();

    from.setHours(0, 0, 0, 0);
    to.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    if (from > to) {
      this.showAlert(
        this.translationService.translate('PRESCRIPTIONS_FORM.INVALID_RANGE') || 'From Date must be less than or equal To Date',
        'warning'
      );
      return false;
    }

    if (from > today || to > today) {
      this.showAlert(
        this.translationService.translate('PRESCRIPTIONS_FORM.NO_FUTURE') || 'Dates cannot be in the future',
        'warning'
      );
      return false;
    }

    return true;
  }

  onSubmit(form?: NgForm) {
     if (!this.isDateRangeValid()) {
    return;
  }
    this.loadPrescriptions();
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
