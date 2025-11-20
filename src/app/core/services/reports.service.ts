// src/app/core/services/reports.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private apiUrl = 'https://patientgateapi.rsys.life:551/api/Transactions/GetSpecificTrans';
  private basicAuth = 'Basic ' + btoa('AHCSecretKey:ZGF0YW9jZWFuQDIwMjI=');

  constructor(private http: HttpClient) {}

  getReports(type: 'L' | 'R', fromDate: string, toDate: string): Observable<any> {
    console.log('ReportsService: جاري إرسال الطلب للـ API');
    console.log('نوع التقرير:', type === 'L' ? 'معمل (L)' : 'أشعة (R)');
    console.log('من تاريخ:', fromDate);
    console.log('إلى تاريخ:', toDate);

    const headers = new HttpHeaders({
      'Connection-Type': 'mobile',
      'Content-Type': 'application/json',
      'Authorization': this.basicAuth
    });

    // حل آمن 100% لطباعة الـ Headers بدون خطأ TypeScript
    console.log('Headers:', {
      'Connection-Type': 'mobile',
      'Content-Type': 'application/json',
      'Authorization': 'Basic AHCSecr...' // مخفي جزء منه للأمان
    });

    const body = {
      patientID: "47057",
      fromDate: fromDate,
      toDate: toDate,
      respCenterType: type
    };

    console.log('Request Body:', body);

    return this.http.post(this.apiUrl, body, { headers });
  }
}
