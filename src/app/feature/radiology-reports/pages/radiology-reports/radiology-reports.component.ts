
import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../core/services/translation.service';
import { ReportsService } from '../../../reports-category/services/reports-category.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { format } from 'date-fns';

@Component({
  selector: 'app-radiology-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, LoadingSpinnerComponent],
  templateUrl: './radiology-reports.component.html',
  styleUrls: ['./radiology-reports.component.css']
})
export class RadiologyReportsComponent implements OnInit {
  currentLang = 'ar';
  reports: any[] = [];
  patientName = localStorage.getItem('patientName') || localStorage.getItem('userNameAR') || 'المريض';
  fromDate = '';
  toDate = '';
  today = format(new Date(), 'yyyy-MM-dd');
  isLoading = false;
  errorMessage = '';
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

  onDateRangeChange() {
    if (this.fromDate && this.toDate && this.fromDate <= this.toDate) {
      this.fetchReports(this.fromDate, this.toDate);
    }
  }

  private fetchReports(fromDate: string, toDate: string) {
    this.isLoading = true;
    this.errorMessage = '';
    console.log('[RadiologyReports] Fetching reports:', { type: this.reportType, fromDate, toDate });
    
    this.reportsService.getReports(this.reportType, fromDate, toDate).subscribe({
      next: (res: any) => {
        console.log('[RadiologyReports] API Response:', res);
        this.reports = res.data || [];
        console.log('[RadiologyReports] Reports loaded:', this.reports.length, 'records');
        this.isLoading = false;
        
        if (this.reports.length === 0) {
          this.errorMessage = 'لا توجد تقارير أشعة في هذا النطاق الزمني';
        }
      },
      error: (err: any) => {
        console.error('[RadiologyReports] Error fetching reports:', err);
        this.reports = [];
        this.isLoading = false;
        this.errorMessage = err || 'فشل تحميل التقارير';
        this.showToast(this.errorMessage, 'warning');
      }
    });
  }

  downloadReport(report: any) {
    const payload = { 
      ...report, 
      respCenterType: this.reportType 
    };
    this.reportsService.sendReportToWhatsApp(payload).subscribe({
      next: () => this.showToast('تم إرسال تقرير الأشعة إلى واتسابك بنجاح!', 'success'),
      error: () => this.showToast('جاري المعالجة.. سيصلك التقرير قريبًا', 'warning')
    });
  }

  retryLoad(): void {
    this.errorMessage = '';
    this.loadToday();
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
