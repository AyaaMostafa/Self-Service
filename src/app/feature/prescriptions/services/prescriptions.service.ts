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
    const url = 'https://automation.rsys.life/webhook-test/report';
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post(url, payload, { headers }).pipe(
      catchError(err => {
        console.error('Webhook POST error', err);
        return of({ error: true, details: err });
      })
    );
  }
}
