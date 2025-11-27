import { Injectable } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpInterceptor } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    console.log('🔄 Interceptor processing request:', request.url);
    
    // Exclude APIs that use Basic Auth instead of Bearer token
    const medicalDocumentApiUrl = 'https://patientgateapi.rsys.life:551/api/Transactions/MedicalDocument';
    const patientApprovalsApiUrl = 'https://patientgateapi.rsys.life:551/api/Authorization/PatientApprovals';
    
    const isMedicalDocumentApi = request.url.includes(medicalDocumentApiUrl);
    const isPatientApprovalsApi = request.url.includes(patientApprovalsApiUrl);
    
    if (isMedicalDocumentApi || isPatientApprovalsApi) {
      console.log('🏥 Basic Auth API detected - skipping Bearer token interceptor');
      console.log('📝 This API uses Basic Auth, headers will be set by service');
      return next.handle(request);
    }
    
    // Get the auth token from local storage
    const authToken = localStorage.getItem('accessToken');
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    console.log('🔍 Auth Status Check:');
    console.log('  - URL:', request.url);
    console.log('  - isLoggedIn flag:', isLoggedIn);
    console.log('  - Token exists:', !!authToken);
    console.log('  - Token length:', authToken?.length || 0);
    
    if (authToken && authToken.trim() !== '' && isLoggedIn === 'true') {
      console.log('✅ Adding Authorization header to request');
      console.log('🔑 Token preview:', authToken.substring(0, 50) + '...');
      
      const authRequest = request.clone({
        headers: request.headers.set('Authorization', `Bearer ${authToken}`)
      });
      
      console.log('📋 Final request headers:', 
        authRequest.headers.keys().map(key => `${key}: ${authRequest.headers.get(key)?.substring(0, 50)}...`)
      );
      
      return next.handle(authRequest);
    }
    
    console.log('❌ No valid auth token found for:', request.url);
    console.log('📤 Proceeding without Authorization header');
    return next.handle(request);
  }
}