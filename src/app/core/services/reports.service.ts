// src/app/core/services/reports.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  private getTransUrl = 'https://patientgateapi.rsys.life:551/api/Transactions/GetSpecificTrans';
  private whatsappWebhook = 'https://automation.rsys.life/webhook/report';

  private basicAuth = 'Basic ' + btoa('AHCSecretKey:ZGF0YW9jZWFuQDIwMjI=');

  constructor(private http: HttpClient) {}

  getReports(type: 'L' | 'R', fromDate: string, toDate: string): Observable<any> {
    console.log('جاري جلب التقارير...');

    const headers = new HttpHeaders({
      'Connection-Type': 'mobile',
      'Content-Type': 'application/json',
      'Authorization': this.basicAuth
    });

    const body = {
      patientID: "47057",
      fromDate: fromDate,
      toDate: toDate,
      respCenterType: type
    };

    return this.http.post(this.getTransUrl, body, { headers });
  }

  sendReportToWhatsApp(report: any): Observable<any> {
    const payload = {
      thID: report.thID || 0,
      transNum: report.transNum || 0,
      doctorId: report.doctorId || 0,
      doctorEngName: report.doctorEngName || report.doctorArbName || "Unknown Doctor",
      patFileNum: parseInt(localStorage.getItem('nationalId') || '47057', 10),
      respCenterEngName: report.respCenterType === 'L' ? 'Laboratory' : 'Radiology',
      transDate: report.transDate || new Date().toISOString(),
      report_spName: report.respCenterType === 'L' ? 'sp_NTLabCustomForms' : 'sp_NTRadCustomForms',
      rptId: report.respCenterType === 'L' ? 'LabFormsPrinting' : 'RadFormsPrinting'
    };

    console.log('إرسال تقرير إلى الواتساب:', payload);

    return this.http.post(this.whatsappWebhook, payload);
  }
}
