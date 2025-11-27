import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { PrescriptionsRequest, PrescriptionsResponse } from '../model/prescriptions.model';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class PrescriptionsService {
  private readonly API_URL = environment.PHARMACY_API_URL;
  private readonly AUTH_HEADER = environment.PHARMACY_API_AUTH || '';

  constructor(private http: HttpClient, private auth: AuthService) { }

  fetchPrescriptions(request: PrescriptionsRequest): Observable<PrescriptionsResponse | null> {
    // prefer environment basic auth if set, otherwise fall back to bearer token from AuthService
    const authHeaderValue = this.AUTH_HEADER || (this.auth && this.auth.accessToken ? `Bearer ${this.auth.accessToken}` : '');

    const headersConfig: any = {
      'Connection-Type': 'mobile',
      'Content-Type': 'application/json'
    };
    if (authHeaderValue) headersConfig['Authorization'] = authHeaderValue;

    const headers = new HttpHeaders(headersConfig);

    // debug: log outgoing request (remove in production)
    console.debug('Prescriptions request ->', { url: this.API_URL, body: request, headers: headersConfig });

    return this.http.post<PrescriptionsResponse>(this.API_URL, request, { headers, withCredentials: false }).pipe(
      map(resp => resp),
      catchError((error) => {
        console.error('Prescriptions API error', error);
        return of(null);
      })
    );
  }

  sendWebhookReport(payload: any): Observable<any> {
    const url = 'https://automation.rsys.life/webhook/report';
    const headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept': 'application/json' });

    // normalize payload to expected shape
    const body: any = {
      requestNum: payload && payload.requestNum ? Number(payload.requestNum) : null,
      transDate: this.formatToDateTime(payload && payload.transDate ? payload.transDate : ''),
      patientName: payload && payload.patientName ? payload.patientName : '',
      doctorEngName: payload && payload.doctorEngName ? payload.doctorEngName : '',
      report_spName: payload && payload.report_spName ? payload.report_spName : '',
      rptId: payload && payload.rptId ? payload.rptId : '',
      respCenterEngName: payload && payload.respCenterEngName ? payload.respCenterEngName : ''
    };

    return this.http.post(url, body, { headers, withCredentials: false }).pipe(
      catchError(err => {
        console.error('Webhook POST error', err);
        return of({ error: true, details: err });
      })
    );
  }

  private formatToDateTime(value: string): string {
    if (!value) return '';
    // If already in datetime format, return as-is
    if (/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) return value;
    // If date-only like YYYY-MM-DD -> append T00:00:00
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00`;
    // Try to parse with Date and format
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}T00:00:00`;
  }
}
