import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    
    // Exclude APIs that use Basic Auth instead of Bearer token
    const medicalDocumentApiUrl = 'https://patientgateapi.rsys.life:551/api/Transactions/MedicalDocument';
    const patientApprovalsApiUrl = 'https://patientgateapi.rsys.life:551/api/Authorization/PatientApprovals';
    const prescriptionsApiUrl = 'https://patientgateapi.rsys.life:551/api/Orders/PharmacyOrder';
    const sendReportApiUrl = 'https://automation.rsys.life/webhook-test/report';
    const isMedicalDocumentApi = request.url.includes(medicalDocumentApiUrl);
    const isPatientApprovalsApi = request.url.includes(patientApprovalsApiUrl);
    const isPrescriptiomApi = request.url.includes(prescriptionsApiUrl);
    const isSendReportApi = request.url.includes(sendReportApiUrl);
    
    if (isMedicalDocumentApi|| isPatientApprovalsApi || isPrescriptiomApi || isSendReportApi) {
      return next.handle(request);
    }
    
    // Get the auth token from local storage
    const authToken = localStorage.getItem('accessToken');
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (authToken && authToken.trim() !== '' && isLoggedIn === 'true') {
      const authRequest = request.clone({
        headers: request.headers.set('Authorization', `Bearer ${authToken}`)
      });
      
      return next.handle(authRequest);
    }
    return next.handle(request);
  }
}