// src/app/feature/reports-category/services/reports-category.service.ts

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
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

  constructor(private http: HttpClient) {}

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

  getReports(type: 'L' | 'R', fromDate: string, toDate: string): Observable<any> {
    const patientID = localStorage.getItem('fileNum') || localStorage.getItem('patientId') || '47057';

    const body = {
      patientID: patientID,
      fromDate: fromDate,
      toDate: toDate,
      respCenterType: type
    };

    console.log(`جاري جلب تقارير ${type === 'L' ? 'المعمل' : 'الأشعة'} من ${fromDate} إلى ${toDate}`);

    return this.http.post<any>(
      environment.REPORTS_API_URL,
      body,
      { headers: this.headers }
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

    console.log('إرسال تقرير إلى واتساب:', payload);

    return this.http.post(environment.WHATSAPP_WEBHOOK, payload);
  }

  getCategoryById(id: string): ReportsCategory | undefined {
    const categories = [
      { id: 'L', nameAr: 'تحاليل المعمل', nameEn: 'Laboratory', icon: 'fa-flask', color: '#3B6DA6' },
      { id: 'R', nameAr: 'تقارير الأشعة', nameEn: 'Radiology', icon: 'fa-x-ray', color: '#29CAD2' }
    ];
    return categories.find(c => c.id === id);
  }
}
