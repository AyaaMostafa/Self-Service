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
    const TransactionsApiUrl = 'https://patientgateapi.rsys.life:551/api/Transactions/GetAllTrans';
    const sendReportApiUrl = 'https://automation.rsys.life/webhook-test/report';
    const isMedicalDocumentApi = request.url.includes(medicalDocumentApiUrl);
    const isPatientApprovalsApi = request.url.includes(patientApprovalsApiUrl);
    const isPrescriptiomApi = request.url.includes(prescriptionsApiUrl);
    const isTransactionApi = request.url.includes(TransactionsApiUrl);
    const isSendReportApi = request.url.includes(sendReportApiUrl);

    if (isMedicalDocumentApi|| isPatientApprovalsApi || isPrescriptiomApi || isSendReportApi || isTransactionApi) {
      return next.handle(request);
    }

    // Get the auth token from local storage
    const authToken = localStorage.getItem('accessToken');
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const isAutoRenew = request.url.includes('/AutoRenew');

    console.debug('[AuthInterceptor] Request:', request.url);
    console.debug('[AuthInterceptor] Token exists:', !!authToken, 'Token length:', authToken?.length);
    console.debug('[AuthInterceptor] isLoggedIn:', isLoggedIn);

    if (isAutoRenew) {
      console.debug('[AuthInterceptor] Skipping attaching Bearer token for AutoRenew request');
      return next.handle(request);
    }

    if (authToken && authToken.trim() !== '' && isLoggedIn === 'true') {
      const authRequest = request.clone({
        headers: request.headers.set('Authorization', `Bearer ${authToken}`)
      });
      console.debug('[AuthInterceptor] Bearer token attached to:', request.url);

      return next.handle(authRequest);
    }
    console.debug('[AuthInterceptor] No Bearer token attached - conditions not met');
    return next.handle(request);
  }
}
