import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map, retry } from 'rxjs/operators';
import { PatientApprovalsRequest, PatientApprovalsResponse } from '../model/medical-approvals.model';

@Injectable({
  providedIn: 'root'
})
export class MedicalApprovalsService {
  private apiUrl = 'https://patientgateapi.rsys.life:551/api/Authorization/PatientApprovals';

  constructor(private http: HttpClient) {}

  /**
   * Get patient medical approvals from the API
   * Uses Basic Auth with the same credentials as medical documents API (sick leave)
   */
  getPatientApprovals(patientId: string): Observable<PatientApprovalsResponse> {
    const requestPayload: PatientApprovalsRequest = {
      patientId: patientId
    };

    console.log('🚀 Calling patient approvals API:', this.apiUrl);
    console.log('📝 Request payload:', JSON.stringify(requestPayload, null, 2));

    // Use the same Basic Auth credentials as sick leave medical documents API
    // Username: AHCSecretKey, Password: ZGF0YW9jZWFuQDIwMjI= (already Base64 encoded = dataocean@2022)
    const username = 'AHCSecretKey';
    const password = 'ZGF0YW9jZWFuQDIwMjI=';
    const credentials = `${username}:${password}`;
    const basicAuth = btoa(credentials);

    const headers = new HttpHeaders({
      'Connection-Type': 'mobile',
      'Content-Type': 'application/json',
      'Authorization': `Basic ${basicAuth}`
    });

    return this.http.post<PatientApprovalsResponse>(this.apiUrl, requestPayload, { headers })
      .pipe(
        retry(1),
        map(response => {
          console.log('✅ Patient approvals API response:', response);
          return response;
        }),
        catchError(this.handleError)
      );
  }

  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'An unknown error occurred!';
    
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 0:
          errorMessage = 'Unable to connect to the server. Please check your internet connection.';
          break;
        case 400:
          errorMessage = 'Bad request. Please check your input data.';
          break;
        case 401:
          errorMessage = 'Unauthorized. Please log in again.';
          break;
        case 403:
          errorMessage = 'Access denied.';
          break;
        case 404:
          errorMessage = 'The requested resource was not found.';
          break;
        case 500:
          errorMessage = 'Internal server error. Please try again later.';
          break;
        default:
          errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      }
    }
    
    console.error('❌ API Error:', error);
    return throwError(() => errorMessage);
  };
}
