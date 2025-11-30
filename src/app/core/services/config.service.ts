import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {

  private get authBaseUrl(): string {

    if (typeof window !== 'undefined' && (location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      return 'http://appointment.rsys.life:85/api/AuthorizationForWeb';
    }
    return 'http://appointment.rsys.life:85/api/AuthorizationForWeb';
  }

  readonly auth = {
    baseUrl: this.authBaseUrl,
    endpoints: {
      loginWeb: 'LoginWeb',
      VerifyOtpWeb: 'VerifyOtpWeb',
      AutoRenew: 'AutoRenew'
    }
  };

  readonly sickLeave = {
    baseUrl: 'https://saautomation.rsys.life/webhook/sickleaverequest'
  };

  readonly pharmacy = {
    baseUrl: 'https://patientgateapi.rsys.life:551/api/Orders/PharmacyOrder',
    auth: 'Basic QUhDU2VjcmV0S2V5OlpHRjBZVzlqWldGdVFESXdNakk9'
  };

  readonly reports = {
    baseUrl: 'https://patientgateapi.rsys.life:551/api/Transactions/GetSpecificTrans',
    auth: 'Basic ' + btoa('AHCSecretKey:ZGF0YW9jZWFuQDIwMjI=')
  };

  readonly whatsapp = {
    webhook: 'https://automation.rsys.life/webhook/report'
  };

  getAuthEndpoint(endpoint: keyof typeof this.auth.endpoints): string {
    return `${this.auth.baseUrl}/${this.auth.endpoints[endpoint]}`;
  }

  get isProduction(): boolean {
    return environment.production;
  }

  get currentUrl(): string {
    return this.auth.baseUrl;
  }
}
