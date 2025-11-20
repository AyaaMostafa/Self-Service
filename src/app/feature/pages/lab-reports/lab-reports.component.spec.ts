import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { CommonModule, DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TranslationService } from '../../../core/services/translation.service';
import { ReportsService } from '../../../core/services/reports.service';
import { format } from 'date-fns';

@Component({
  selector: 'app-lab-reports',
  standalone: true,
  imports: [CommonModule, DatePipe, TranslateModule],
  templateUrl: './lab-reports.component.html',
  styleUrls: ['./lab-reports.component.css']
})
export class LabReportsComponent implements OnInit {
  currentLang = 'ar';
  reports: any[] = [];
  today = format(new Date(), 'yyyy-MM-dd');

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
    console.log('Lab Reports Page Loaded');
    this.loadTodayReports();
  }

  loadTodayReports() {
    this.fetchReports(this.today, this.today);
    const input = document.querySelector('input[type="date"]') as HTMLInputElement;
    if (input) input.value = '';
  }

  onDateChange(event: any) {
    const date = event.target.value;
    if (date) {
      console.log('تم اختيار تاريخ جديد:', date);
      this.fetchReports(date, date);
    }
  }

  clearDate() {
    console.log('تم الرجوع إلى اليوم');
    this.loadTodayReports();
  }

  private fetchReports(fromDate: string, toDate: string) {
    console.log('جاري جلب تقارير المعمل...');
    this.reportsService.getReports('L', fromDate, toDate).subscribe({
      next: (res: any) => {
        console.log('نجح الطلب!', res);
        if (res.code === 200 && res.data && res.data.length > 0) {
          this.reports = res.data;
          console.log('تم تحميل', this.reports.length, 'تقرير معمل');
          console.table(this.reports.map(r => ({
            التاريخ: r.transDate?.split('T')[0],
            الدكتور: r.doctorArbName,
            التحليل: r.transDtl[0]?.serviceArbName || 'غير محدد'
          })));
        } else {
          this.reports = [];
          console.log('لا توجد تقارير معمل في هذا التاريخ');
        }
      },
      error: (err) => {
        console.error('خطأ في جلب تقارير المعمل:', err);
        console.error('الحالة:', err.status);
        console.error('الرسالة:', err.error);
        this.reports = [];
      }
    });
  }

  goBack() { this.location.back(); }

  downloadReport() {
    const alertBox = document.createElement('div');
    alertBox.innerText = 'سيتم إرسال التقرير إلى رقم الواتس الخاص بك';
    alertBox.style.cssText = `
      position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
      background:#4caf50;color:white;padding:20px 30px;border-radius:12px;
      font-size:16px;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,0.3);
      transition:opacity 0.4s;
    `;
    document.body.appendChild(alertBox);
    setTimeout(() => {
      alertBox.style.opacity = '0';
      setTimeout(() => document.body.removeChild(alertBox), 400);
    }, 2000);
  }
}
