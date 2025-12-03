import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { TransactionsRequest, TransactionsResponse } from '../model/transactions.model';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class TransactionsService {
  private readonly API_URL = environment.TRANSACTIONS_API_URL || '';
  private readonly AUTH_HEADER = environment.API_AUTH || '';

  constructor(private http: HttpClient, private auth: AuthService) { }

  fetchTransactions(request: TransactionsRequest): Observable<TransactionsResponse | null> {
    const authHeaderValue = this.AUTH_HEADER || (this.auth && (this.auth as any).accessToken ? `Bearer ${(this.auth as any).accessToken}` : '');

    const headersConfig: any = {
      'Connection-Type': 'mobile',
      'Content-Type': 'application/json'
    };
    if (authHeaderValue) headersConfig['Authorization'] = authHeaderValue;

    const headers = new HttpHeaders(headersConfig);

    return this.http.post<TransactionsResponse>(this.API_URL, request, { headers, withCredentials: false }).pipe(
      catchError((error) => {
        console.error('Transactions API error', error);
        return of(null);
      })
    );
  }

  sendWebhookReport(payload: any): Observable<any> {
    const url = environment.WHATSAPP_WEBHOOK || 'https://automation.rsys.life/webhook/report';
    const headers = new HttpHeaders({ 'Content-Type': 'application/json', 'Accept': 'application/json' });
    // Build webhook body matching the required schema
    const body: any = {
      thID: payload && payload.thID ? Number(payload.thID) : (payload && payload.thId ? Number(payload.thId) : null),
      transNum: payload && payload.transNum ? Number(payload.transNum) : null,
      doctorId: payload && payload.doctorId ? Number(payload.doctorId) : (payload && payload.doctorId === 0 ? 0 : (payload && payload.doctorId ? Number(payload.doctorId) : null)),
      doctorEngName: payload && payload.doctorEngName ? payload.doctorEngName : '',
      patFileNum: payload && payload.patFileNum ? Number(payload.patFileNum) : (payload && payload.patFileNum === 0 ? 0 : (payload && payload.patFileNum ? Number(payload.patFileNum) : null)),
      respCenterEngName: payload && payload.respCenterEngName ? payload.respCenterEngName : 'Transaction',
      transDate: this.formatToDateTime(payload && payload.transDate ? payload.transDate : ''),
      report_spName: payload && payload.report_spName ? payload.report_spName : '',
      rptId: payload && payload.rptId ? payload.rptId : ''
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
    if (/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) return value;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00`;
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}T00:00:00`;
  }
}
