import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../../core/services/translation.service';
import { ReportsService } from '../../../../core/services/reports.service';
import { format } from 'date-fns';


@Component({
  selector: 'app-lab-reports',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './lab-reports.component.html',
  styleUrls: ['./lab-reports.component.css']
})
export class LabReportsComponent implements OnInit {
  currentLang = 'ar';
  reports: any[] = [];
  today = format(new Date(), 'yyyy-MM-dd');
  patientName = localStorage.getItem('patientName') || 'محمد أحمد';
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
    //this.loadTodayReports();
    this.reports = [
  {
    transDtl: [
      { serviceArbName: 'تحليل دم', serviceEngName: 'Blood Test' }
    ],
    transDate: '2025-11-20T08:00:00',
    doctorArbName: 'د. علي',
    doctorEngName: 'Dr. Ali'
  }
];
  }

  loadTodayReports() {
    this.fetchReports(this.today, this.today);
    const input = document.querySelector('input[type="date"]') as HTMLInputElement;
    if (input) input.value = '';
  }

  onDateChange(event: any) {
    const date = event.target.value;
    if (date) this.fetchReports(date, date);
  }

  clearDate() {
    this.loadTodayReports();
  }

  private fetchReports(fromDate: string, toDate: string) {
    this.reportsService.getReports('L', fromDate, toDate).subscribe({
      next: (res: any) => {
        this.reports = res.code === 200 && res.data ? res.data : [];
        console.log('تقارير المعمل محملة:', this.reports.length);
      },
      error: () => this.reports = []
    });
  }

  downloadReport(report: any) {
    const reportWithType = { ...report, respCenterType: 'L' };

    this.reportsService.sendReportToWhatsApp(reportWithType).subscribe({
      next: (res) => {
        console.log('تم إرسال التقرير على الواتساب:', res);
        this.showToast('تم إرسال التقرير إلى واتسابك بنجاح!', 'success');
      },
      error: (err) => {
        console.error('فشل إرسال التقرير:', err);
        this.showToast('جاري المعالجة.. سيصلك التقرير قريبًا', 'warning');
      }
    });
  }

  private showToast(message: string, type: 'success' | 'warning' = 'success') {
    const toast = document.createElement('div');
    toast.innerText = message;
    toast.style.cssText = `
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: ${type === 'success' ? '#4caf50' : '#ff9800'};
      color: white; padding: 20px 40px; border-radius: 12px; font-size: 18px;
      font-weight: bold; z-index: 9999; box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      animation: fade 3s forwards;
    `;
    document.body.appendChild(toast);

    const style = document.createElement('style');
    style.innerHTML = `
      @keyframes fade {
        0% { opacity: 0; transform: translate(-50%, -60%); }
        15%, 85% { opacity: 1; transform: translate(-50%, -50%); }
        100% { opacity: 0; transform: translate(-50%, -40%); }
      }
    `;
    document.head.appendChild(style);

    setTimeout(() => {
      document.body.removeChild(toast);
      document.head.removeChild(style);
    }, 3000);
  }

  goBack() { this.location.back(); }
}
