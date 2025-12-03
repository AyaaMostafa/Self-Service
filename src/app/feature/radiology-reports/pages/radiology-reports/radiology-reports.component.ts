
import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../core/services/translation.service';
import { ReportsService } from '../../../reports-category/services/reports-category.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { format } from 'date-fns';
import { TransactionData } from '../../../reports-category/model/transaction.model';

@Component({
  selector: 'app-radiology-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, LoadingSpinnerComponent],
  templateUrl: './radiology-reports.component.html',
  styleUrls: ['./radiology-reports.component.css']
})
export class RadiologyReportsComponent implements OnInit {
  currentLang = 'ar';
  reports: TransactionData[] = [];
  patientName = '';
  patientId = '';
  pIdLocal = '';
  fileNumLocal = '';
  doidLocal = '';
  apiUsedPatientId = '';
  apiReturnedIds: string[] = [];
  apiUsedMatchesStored = true;
  apiReturnedContainsStoredFileNum = false;
  showDebug = false;
  fromDate = '';
  toDate = '';
  fromTouched = false;
  toTouched = false;
  today = format(new Date(), 'yyyy-MM-dd');
  isLoading = false;
  private readonly reportType: 'R' = 'R';

  constructor(
    private location: Location,
    private translationService: TranslationService,
    private reportsService: ReportsService
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      // update displayed patient name when language changes
      const nameAR = localStorage.getItem('userNameAR') || '';
      const nameEN = localStorage.getItem('userNameEN') || '';
      this.patientName = this.currentLang === 'ar' ? (nameAR || localStorage.getItem('patientName') || '') : (nameEN || localStorage.getItem('patientName') || '');
    });
    this.readStoredPatientInfo();
  }

  ngOnInit(): void {
    this.loadToday();
  }

  private readStoredPatientInfo(): void {
    try {
      const pId = localStorage.getItem('pId') || '';
      const fileNum = localStorage.getItem('fileNum') || '';
      const doid = localStorage.getItem('doid') || '';
      const nameAR = localStorage.getItem('userNameAR') || '';
      const nameEN = localStorage.getItem('userNameEN') || '';
      const name = this.currentLang === 'ar' ? (nameAR || localStorage.getItem('patientName') || '') : (nameEN || localStorage.getItem('patientName') || '');
      // store raw ids for debugging
      this.pIdLocal = pId;
      this.fileNumLocal = fileNum;
      this.doidLocal = doid;

      if (pId) {
        this.patientId = pId;
      } else if (fileNum) {
        this.patientId = fileNum;
      } else if (doid) {
        this.patientId = doid;
      }
      if (name) this.patientName = name;
      console.log('[RadiologyReportsComponent] Patient info loaded:', {
        pId: this.pIdLocal,
        fileNum: this.fileNumLocal,
        doid: this.doidLocal,
        patientId: this.patientId,
        patientName: this.patientName
      });
    } catch (e) {
      // ignore
    }
  }

  loadToday() {
    this.fromDate = this.today;
    this.toDate = this.today;
    this.fromTouched = true;
    this.toTouched = true;
    this.fetchReports(this.today, this.today);
  }

  onDateRangeChange(kind?: 'from' | 'to') {
    if (kind === 'from') this.fromTouched = true;
    if (kind === 'to') this.toTouched = true;

    // Only proceed when both fields have been selected by the user
    if (!this.fromTouched || !this.toTouched) return;

    if (!this.fromDate || !this.toDate) return;
    const today = this.getTodayForInput();
    if (this.fromDate > this.toDate) {
      this.showToast(this.currentLang === 'ar' ? 'تاريخ البداية يجب أن يكون أقل أو يساوي تاريخ النهاية' : 'From date must be less than or equal To date', 'warning');
      return;
    }
    if (this.fromDate > today || this.toDate > today) {
      this.showToast(this.currentLang === 'ar' ? 'التواريخ لا يمكن أن تكون في المستقبل' : 'Dates cannot be in the future', 'warning');
      return;
    }
    this.fetchReports(this.fromDate, this.toDate);
  }

  private normalizeDateForBackend(dateStr: string): string {
    if (!dateStr) return '';
    const isoLike = /^\d{4}-\d{2}-\d{2}$/;
    if (isoLike.test(dateStr)) return dateStr;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  getTodayForInput(): string {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  private fetchReports(fromDate: string, toDate: string) {
    this.isLoading = true;
    if (!this.patientId) this.readStoredPatientInfo();
    const normFrom = this.normalizeDateForBackend(fromDate);
    const normTo = this.normalizeDateForBackend(toDate);
    // Fetching reports (silent)
    this.reportsService.getReports(this.reportType, normFrom, normTo).subscribe({
      next: (res: any) => {
        // API response (silent)
        this.reports = res.data || [];
        this.apiUsedPatientId = String(res?.patientID || '');
        this.apiReturnedIds = (this.reports || []).map(r => {
          const dtlIds = (r.transDtl || []).map((d: any) => d.dtlID).join(',');
          return `thID:${r.thID} transNum:${r.transNum} patFileNum:${r.patFileNum} dtlIDs:${dtlIds}`;
        });
        const storedIds = [this.pIdLocal, this.doidLocal, this.fileNumLocal].map(x => String(x || ''));
        this.apiUsedMatchesStored = storedIds.includes(this.apiUsedPatientId);
        this.apiReturnedContainsStoredFileNum = (this.reports || []).some(r => String(r.patFileNum || '') === String(this.fileNumLocal || '') || String(r.patFileNum || '') === String(this.doidLocal || ''));
        // reports loaded (silent)
        this.isLoading = false;
      },
      error: (err: any) => {
        console.error('[RadiologyReports] Error fetching reports:', err);
        this.reports = [];
        this.isLoading = false;
        this.showToast(err.messageAr || 'فشل تحميل التقارير', 'warning');
      }
    });
  }

  downloadReport(report: TransactionData) {
    const payload = { ...report, respCenterType: 'R' };
    this.reportsService.sendReportToWhatsApp(payload).subscribe({
      next: () => this.showToast('تم إرسال تقرير الأشعة إلى واتسابك بنجاح!', 'success'),
      error: () => this.showToast('جاري المعالجة.. سيصلك التقرير قريبًا', 'warning')
    });
  }

  private showToast(message: string, type: 'success' | 'warning' = 'success') {
    const toast = document.createElement('div');
    toast.innerText = message;
    toast.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: ${type === 'success' ? '#10b981' : '#f59e0b'};
      color: white; padding: 18px 40px; border-radius: 16px; font-size: 18px;
      font-weight: bold; z-index: 9999; box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      font-family: 'Cairo', sans-serif; direction: rtl; text-align: center;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  goBack() {
    this.location.back();
  }
}
