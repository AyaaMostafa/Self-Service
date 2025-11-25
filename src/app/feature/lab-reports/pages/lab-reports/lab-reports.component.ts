import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../core/services/translation.service';
import { ReportsService } from '../../../../core/services/reports.service';
import { format } from 'date-fns';

@Component({
  selector: 'app-lab-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './lab-reports.component.html',
  styleUrls: ['./lab-reports.component.css']
})
export class LabReportsComponent implements OnInit {
  currentLang = 'ar';
  reports: any[] = [];
  patientName = localStorage.getItem('patientName') || 'محمد أحمد';

  // Date Range
  fromDate: string = '';
  toDate: string = '';
  today = format(new Date(), 'yyyy-MM-dd');
  isLoading = false;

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
    if (this.isValidRange) {
      this.fetchReports(this.fromDate, this.toDate);
    }
  }

  searchByRange() {
    if (this.isValidRange) {
      this.fetchReports(this.fromDate, this.toDate);
    }
  }

  get isValidRange(): boolean {
    if (!this.fromDate || !this.toDate) return false;
    return this.fromDate <= this.toDate;
  }

  private fetchReports(fromDate: string, toDate: string) {
    this.isLoading = true;
    this.reportsService.getReports('L', fromDate, toDate).subscribe({
      next: (res: any) => {
        this.reports = res.code === 200 && res.data ? res.data : [];
        this.isLoading = false;
      },
      error: () => {
        this.reports = [];
        this.isLoading = false;
        this.showToast('فشل تحميل التقارير', 'warning');
      }
    });
  }

  downloadReport(report: any) {
    const reportWithType = { ...report, respCenterType: 'L' };
    this.reportsService.sendReportToWhatsApp(reportWithType).subscribe({
      next: () => this.showToast('تم إرسال التقرير إلى واتسابك بنجاح!', 'success'),
      error: () => this.showToast('جاري المعالجة.. سيصلك التقرير قريبًا', 'warning')
    });
  }

  private showToast(message: string, type: 'success' | 'warning' = 'success') {
    const toast = document.createElement('div');
    toast.innerText = message;
    toast.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: ${type === 'success' ? '#10b981' : '#f59e0b'};
      color: white; padding: 20px 50px; border-radius: 16px; font-size: 18px;
      font-weight: bold; z-index: 9999; box-shadow: 0 15px 35px rgba(0,0,0,0.3);
      animation: fadeInOut 3s forwards; direction: rtl; font-family: 'Cairo', sans-serif;
    `;
    document.body.appendChild(toast);

    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -70%); }
        15%, 85% { opacity: 1; transform: translate(-50%, -50%); }
        100% { opacity: 0; transform: translate(-50%, -30%); }
      }
    `;
    document.head.appendChild(style);

    setTimeout(() => {
      document.body.removeChild(toast);
      document.head.removeChild(style);
    }, 3000);
  }

  goBack() {
    this.location.back();
  }
}
