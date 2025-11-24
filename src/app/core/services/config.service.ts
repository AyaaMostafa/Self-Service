import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

/**
 * Centralized Configuration Service
 * Provides typed access to environment variables with defaults and validation
 */
@Injectable({
  providedIn: 'root'
})
export class ConfigService {

  // API URLs with defaults
  readonly auth = {
    baseUrl: environment.AUTH_API_URL || 'http://appointment.rsys.life:85/api/AuthorizationForWeb',
    endpoints: {
      loginWeb: 'LoginWeb',
      VerifyOtpWeb: 'VerifyOtpWeb',
      refreshToken: 'RefreshToken'
    }
  };

  readonly sickLeave = {
    baseUrl: environment.SICK_LEAVE_API_URL || 'https://saautomation.rsys.life/webhook/sickleaverequest'
  };

  readonly pharmacy = {
    baseUrl: environment.PHARMACY_API_URL || 'https://patientgateapi.rsys.life:551/api/Orders/PharmacyOrder',
    auth: environment.PHARMACY_API_AUTH || ''
  };

  // Feature flags
  readonly features = {
    enableDebugMode: !environment.production,
    enableAnalytics: environment.production,
    enableSickLeave: true,
    enablePharmacy: true
  };

  // UI Configuration
  readonly ui = {
    defaultLanguage: 'ar',
    supportedLanguages: ['ar', 'en'],
    itemsPerPage: 10,
    maxFileSize: 5 * 1024 * 1024 // 5MB
  };

  // Validation rules
  readonly validation = {
    phoneNumberPattern: /^(\+966|0)?[5][0-9]{8}$/,
    idNumberPattern: /^[0-9]{10}$/,
    maxNameLength: 50
  };

  constructor() {
    this.validateConfiguration();
  }

  private validateConfiguration(): void {
    // Validate required configurations
    if (!this.auth.baseUrl) {
      console.warn('Auth API URL not configured, using default');
    }

    if (environment.production && !this.pharmacy.auth) {
      console.warn('Pharmacy API auth not configured for production');
    }
  }

  /**
   * Get full API endpoint URL
   */
  getAuthEndpoint(endpoint: keyof typeof this.auth.endpoints): string {
    return `${this.auth.baseUrl}/${this.auth.endpoints[endpoint]}`;
  }

  /**
   * Check if current environment is production
   */
  get isProduction(): boolean {
    return environment.production;
  }

  /**
   * Get environment name for logging/debugging
   */
  get environmentName(): string {
    return environment.production ? 'production' : 'development';
  }
}