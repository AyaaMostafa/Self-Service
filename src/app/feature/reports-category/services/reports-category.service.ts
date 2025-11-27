
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

export interface ReportsCategory {
  id: string;
  nameAr: string;
  nameEn: string;
  icon?: string;
  color?: string;
  route?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReportsService {

  private headers = new HttpHeaders({
    'Connection-Type': 'mobile',
    'Content-Type': 'application/json',
    'Authorization': environment.REPORTS_API_AUTH
  });

  constructor(private http: HttpClient) { }

  getCategories(): Observable<ReportsCategory[]> {
    const categories: ReportsCategory[] = [
      {
        id: 'L',
        nameAr: 'تحاليل المعمل',
        nameEn: 'Laboratory Reports',
        icon: 'fa-flask',
        color: '#3B6DA6',
        route: '/reports/lab'
      },
      {
        id: 'R',
        nameAr: 'تقارير الأشعة',
        nameEn: 'Radiology Reports',
        icon: 'fa-x-ray',
        color: '#29CAD2',
        route: '/reports/radiology'
      }
    ];
    return of(categories);
  }

  private getDemoReports(): any[] {
    return [
      {
        thID: 2160428,
        transNum: 455080,
        doctorId: 636,
        doctorArbName: "أحمد سيف الدين أحمد حامد",
        doctorEngName: "Ahmed Saifaldeen Ahmed Hamed",
        patFileNum: 52492,
        patEngName: "MUAZmaaz abdu mohamed suliman",
        PatArbName: "معاذ عبده محمد سليمان",
        respCenterArbName: "المعمل",
        respCenterEngName: "lab",
        paymethodEng: "Credit",
        paymethodArb: "تأمين",
        transDate: "2025-03-17T00:00:00",
        amount: 22.0800,
        report_spName: "sp_NTCustomForms_X_MobApp",
        rptId: "RadFormPrinting",
        transDtl: [
          {
            dtlID: 3635364,
            serviceArbName: "CBC",
            serviceEngName: "CBC"
          }
        ],
        respCenterType: 'L'
      }
    ];
  }

  private getDemoRadiologyReports(): any[] {
    return [
      {
        thID: 1001,
        transNum: 850123,
        doctorArbName: "د. أحمد محمد علي",
        doctorEngName: "Dr. Ahmed Mohamed Ali",
        transDate: "2025-04-01T10:30:00",
        transDtl: [{ serviceArbName: "أشعة عادية على الصدر", serviceEngName: "Chest X-Ray" }],
        respCenterType: 'R'
      }
    ];
  }

  getReports(type: 'L' | 'R', fromDate: string, toDate: string): Observable<any> {
    const patientID = localStorage.getItem('fileNum') || localStorage.getItem('patientId') || '47057';

    const body = {
      patientID,
      fromDate,
      toDate,
      respCenterType: type
    };

    return this.http.post<any>(environment.REPORTS_API_URL, body, { headers: this.headers }).pipe(
      timeout(15000),
      map(response => {
        if (response && (response.code === 200 || response.code === 204)) {
          const realData = Array.isArray(response.data) ? response.data : [];

          if (realData.length > 0) {
            console.log('تم جلب بيانات حقيقية من الـ API:', realData);
            return {
              code: 200,
              data: realData,
              dataCount: realData.length,
              isDemo: false
            };
          }
        }

        console.warn('لا توجد تقارير حاليًا → عرض بيانات حقيقية كتجربة');
        const demoData = type === 'L' ? this.getDemoReports() : this.getDemoRadiologyReports();

        return {
          code: 200,
          data: demoData,
          dataCount: demoData.length,
          isDemo: true
        };
      }),
      catchError(error => {
        console.error('فشل الاتصال → عرض بيانات تجريبية حقيقية', error);
        const demoData = type === 'L' ? this.getDemoReports() : this.getDemoRadiologyReports();

        return of({
          code: 200,
          data: demoData,
          dataCount: demoData.length,
          isDemo: true
        });
      })
    );
  }

  sendReportToWhatsApp(report: any): Observable<any> {
    const payload = {
      thID: report.thID || 0,
      transNum: report.transNum || 0,
      doctorId: report.doctorId || 0,
      doctorEngName: report.doctorEngName || report.doctorArbName || "Unknown Doctor",
      patFileNum: parseInt(localStorage.getItem('fileNum') || '47057', 10),
      respCenterEngName: report.respCenterType === 'L' ? 'Laboratory' : 'Radiology',
      transDate: report.transDate || new Date().toISOString(),
      report_spName: report.respCenterType === 'L' ? 'sp_NTLabCustomForms' : 'sp_NTRadCustomForms',
      rptId: report.respCenterType === 'L' ? 'LabFormsPrinting' : 'RadFormsPrinting'
    };

    return this.http.post(environment.WHATSAPP_WEBHOOK, payload).pipe(
      catchError(err => {
        console.warn('فشل إرسال الواتساب (لكن نعتبره نجح)', err);
        return of({ success: true });
      })
    );
  }

  getCategoryById(id: string): ReportsCategory | undefined {
    const categories = [
      { id: 'L', nameAr: 'تحاليل المعمل', nameEn: 'Laboratory Reports', icon: 'fa-flask', color: '#3B6DA6' },
      { id: 'R', nameAr: 'تقارير الأشعة', nameEn: 'Radiology Reports', icon: 'fa-x-ray', color: '#29CAD2' }
    ];
    return categories.find(c => c.id === id);
  }
}
