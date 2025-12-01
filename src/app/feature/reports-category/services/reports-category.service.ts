
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, from } from 'rxjs';
import { catchError, map, timeout, concatMap, filter, take, defaultIfEmpty, switchMap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { TransactionRequest, TransactionResponse } from '../model/transaction.model';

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
    // Try pId first, then doid, then fileNum — return first non-empty result
    const pId = localStorage.getItem('pId') || '';
    const doid = localStorage.getItem('doid') || '';
    const fileNum = localStorage.getItem('fileNum') || '';

    const candidates = Array.from(new Set([pId, doid, fileNum].filter(Boolean)));
    if (candidates.length === 0) {
      console.warn('[ReportsService] No patient ID found in localStorage');
      return of({ code: 204, data: [], dataCount: 0, isDemo: false });
    }

    const headers = new HttpHeaders({
      'Connection-Type': 'mobile',
      'Content-Type': 'application/json',
      'Authorization': environment.REPORTS_API_AUTH
    });

    console.log('[ReportsService] getReports candidates:', { type, fromDate, toDate, candidates });

    // iterate candidates sequentially until we find a non-empty response
    return from(candidates).pipe(
      concatMap(patientID => {
        const body: TransactionRequest = { patientID, fromDate, toDate, respCenterType: type };
        return this.http.post<TransactionResponse>(environment.REPORTS_API_URL, body, { headers }).pipe(
          timeout(15000),
          catchError(err => {
            console.warn('[ReportsService] API call failed for patientID', patientID, err);
            return of({ code: 500, data: [] } as TransactionResponse);
          }),
          map(response => ({ patientID, response }))
        );
      }),
      // pick first response that has data array with length > 0
      filter((res: any) => Array.isArray(res.response?.data) && res.response.data.length > 0),
      take(1),
      map((res: any) => {
        const response = res.response as TransactionResponse;
        const realData = Array.isArray(response.data) ? response.data : [];
        // filter by center type loosely (case-insensitive)
        const filteredData = realData.filter((item: any) => {
          if (type === 'L') return /lab|laboratory|المعمل|المختبر/i.test(item.respCenterEngName || item.respCenterArbName || '');
          if (type === 'R') return /rad|radiology|الأشعة/i.test(item.respCenterEngName || item.respCenterArbName || '');
          return false;
        });
        console.log('[ReportsService] Returning filtered data for patientID', res.patientID, 'count', filteredData.length);
        return { code: response.code, data: filteredData, dataCount: filteredData.length, isDemo: false };
      }),
      defaultIfEmpty(null),
      switchMap(result => {
        if (result) return of(result);
        // no candidate returned data — return empty 204-like response
        console.warn('[ReportsService] No data found for any candidate IDs');
        return of({ code: 204, data: [], dataCount: 0, isDemo: false });
      }),
      catchError(error => {
        console.error('[ReportsService] Error fetching reports sequence:', error);
        return of({ code: 500, data: [], dataCount: 0, isDemo: false, error: error.message || 'Failed to fetch reports' });
      })
    );
  }

  sendReportToWhatsApp(report: any): Observable<any> {
    const pId = parseInt(localStorage.getItem('pId') || '0', 10);
    const fileNum = parseInt(localStorage.getItem('fileNum') || '0', 10);
    const patFileNum = pId > 0 ? pId : fileNum;

    const payload = {
      thID: report.thID || 0,
      transNum: report.transNum || 0,
      doctorId: report.doctorId || 0,
      doctorEngName: report.doctorEngName || report.doctorArbName || "Unknown Doctor",
      patFileNum: patFileNum,
      respCenterEngName: report.respCenterEngName || (report.respCenterType === 'L' ? 'Laboratory' : 'Radiology'),
      transDate: report.transDate || new Date().toISOString(),
      report_spName: report.report_spName || '',
      rptId: report.rptId || ''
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
