import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../core/services/translation.service';
import { ReportsService } from '../../../reports-category/services/reports-category.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component'; // ← جديد
import { format } from 'date-fns';

@Component({
  selector: 'app-radiology-reports',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    LoadingSpinnerComponent
  ],
  templateUrl: './radiology-reports.component.html',
  styleUrls: ['./radiology-reports.component.css']
})
export class RadiologyReportsComponent implements OnInit {
  currentLang = 'ar';
  reports: any[] = [];
  patientName = localStorage.getItem('patientName') || localStorage.getItem('userNameAR') || 'محمد أحمد';

  fromDate: string = '';
  toDate: string = '';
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
    });
  }

  ngOnInit(): void {
    this.loadToday();
  }

  loadToday() {
    this.fromDate = this.today;
    this.toDate = this.today;
    this.fetchReports(this.today, this.today);
  }

  formatDateInput(event: any, type: 'from' | 'to') {
    let value = event.target.value.replace(/[^\d]/g, '');
    if (value.length > 8) value = value.slice(0, 8);

    if (value.length >= 5) value = value.slice(0, 4) + '-' + value.slice(4);
    if (value.length >= 8) value = value.slice(0, 7) + '-' + value.slice(7);

    if (type === 'from') this.fromDate = value;
    if (type === 'to') this.toDate = value;
  }

  validateAndFormat(type: 'from' | 'to') {
    const value = type === 'from' ? this.fromDate : this.toDate;
    const cleaned = value.replace(/[^\d]/g, '');

    if (cleaned.length === 8) {
      const formatted = `${cleaned.slice(0,4)}-${cleaned.slice(4,6)}-${cleaned.slice(6,8)}`;
      if (this.isValidDate(formatted)) {
        if (type === 'from') this.fromDate = formatted;
        if (type === 'to') this.toDate = formatted;
        this.onDateRangeChange();
        return;
      }
    }

    if (type === 'from') this.fromDate = '';
    if (type === 'to') this.toDate = '';
  }

  isValidDate(dateString: string): boolean {
    const regex = /^\d{4}-\d{2}-\d{{2}}$/;
    if (!regex.test(dateString)) return false;
    const date = new Date(dateString);
    const timestamp = date.getTime();
    if (typeof timestamp !== 'number' || Number.isNaN(timestamp)) return false;
    return date.toISOString().startsWith(dateString);
  }

  onDateRangeChange() {
    if (this.fromDate && this.toDate && this.fromDate <= this.toDate) {
      this.fetchReports(this.fromDate, this.toDate);
    }
  }

  private fetchReports(fromDate: string, toDate: string) {
    this.isLoading = true;

    this.reportsService.getReports(this.reportType, fromDate, toDate).subscribe({
      next: (res: any) => {
        console.log('استجابة API (الأشعة):', res);

        if (res.code === 200 && res.data?.length > 0) {
          this.reports = res.data;
        } else {
          this.reports = [];
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('خطأ في جلب تقارير الأشعة:', err);
        this.reports = [];
        this.isLoading = false;
        this.showToast('فشل تحميل التقارير، تأكد من الاتصال بالإنترنت', 'warning');
      }
    });
  }

  downloadReport(report: any) {
    const payload = { ...report, respCenterType: 'R' };
    this.reportsService.sendReportToWhatsApp(payload).subscribe({
      next: () => this.showToast('تم إرسال تقرير الأشعة إلى واتسابك بنجاح!', 'success'),
      error: () => this.showToast('جاري المعالجة.. سيصلك التقرير قريبًا', 'warning')
    });
  }

  // Toast مؤقت (هنستبدله بخدمة مشتركة لاحقًا)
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
