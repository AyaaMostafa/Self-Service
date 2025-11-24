import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { PrescriptionsRequest, PrescriptionsResponse } from '../model/prescriptions.model';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PrescriptionsService {
  private readonly API_URL = environment.PHARMACY_API_URL;
  private readonly AUTH_HEADER = environment.PHARMACY_API_AUTH || '';

  constructor(private http: HttpClient) { }

  fetchPrescriptions(request: PrescriptionsRequest): Observable<PrescriptionsResponse | null> {
    const headers = new HttpHeaders({
      'Connection-Type': 'mobile',
      'Content-Type': 'application/json',
      'Authorization': this.AUTH_HEADER
    });

    return this.http.post<PrescriptionsResponse>(this.API_URL, request, { headers }).pipe(
      map(resp => resp),
      catchError((error) => {
        console.error('Prescriptions API error', error);
        return of(null);
      })
    );
  }

  /**
   * Send a webhook report to the external automation URL.
   * Payload should match the remote schema expected by the webhook consumer.
   */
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
