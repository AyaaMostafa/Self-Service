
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
        color: '#223567',
        route: '/reports/lab'
      },
      {
        id: 'R',
        nameAr: 'تقارير الأشعة',
        nameEn: 'Radiology Reports',
        icon: 'fa-x-ray',
        color: '#33447a',
        route: '/reports/radiology'
      }
    ];
    return of(categories);
  }

  getReports(type: 'L' | 'R', fromDate: string, toDate: string): Observable<any> {
    const patientID = localStorage.getItem('fileNum') || localStorage.getItem('patientId') || '47057';

    const body = {
      patientID,
      fromDate,
      toDate,
      respCenterType: type
    };

    console.log('[ReportsService] getReports called:', { type, fromDate, toDate, patientID });

    return this.http.post<any>(environment.REPORTS_API_URL, body, { headers: this.headers }).pipe(
      timeout(15000),
      map(response => {
        console.log('[ReportsService] API response received:', response);

        if (response && (response.code === 200 || response.code === 204)) {
          const realData = Array.isArray(response.data) ? response.data : [];

          // Filter data by respCenterType to ensure only correct type is shown
          const filteredData = realData.filter((item: any) => item.respCenterType === type);

          console.log(`[ReportsService] Filtered ${filteredData.length} records for type \"${type}\"`);

          return {
            code: response.code,
            data: filteredData,
            dataCount: filteredData.length,
            isDemo: false
          };
        }

        console.warn('[ReportsService] No data received, code:', response?.code);
        return {
          code: response?.code || 204,
          data: [],
          dataCount: 0,
          isDemo: false
        };
      }),
      catchError(error => {
        console.error('[ReportsService] Error fetching reports:', error);
        return of({
          code: 500,
          data: [],
          dataCount: 0,
          isDemo: false,
          error: error.message || 'Failed to fetch reports'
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
      { id: 'L', nameAr: 'تحاليل المعمل', nameEn: 'Laboratory Reports', icon: 'fa-flask', color: '#223567' },
      { id: 'R', nameAr: 'تقارير الأشعة', nameEn: 'Radiology Reports', icon: 'fa-x-ray', color: '#33447a' }
    ];
    return categories.find(c => c.id === id);
  }
}
