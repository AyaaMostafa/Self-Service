import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { SickLeaveRequest, SickLeaveApiRequest, SickLeaveType } from '../model/sick-leave.model';

@Injectable({
  providedIn: 'root'
})
export class SickLeaveService {
  private readonly API_URL = 'https://saautomation.rsys.life/webhook/sickleaverequest';

  constructor(private http: HttpClient) { }

  /**
   * Submit a sick leave request
   * @param request The sick leave request data
   * @param userProfile User profile data from other API
   * @returns Observable of the submission result
   */
  submitSickLeaveRequest(request: SickLeaveRequest, userProfile?: any): Observable<any> {
    // Map the form data to API request format
    const apiRequest: SickLeaveApiRequest = {
      IdNumber: userProfile?.IdNumber || '1132006642', // This should come from user profile API
      FirstName: userProfile?.FirstName || 'رائد', // This should come from user profile API
      LastName: userProfile?.LastName || 'الخطاف', // This should come from user profile API
      WorkLocation: userProfile?.WorkLocation || 'شركة كواسب للمقاولات', // This should come from user profile API
      JobTitle: userProfile?.JobTitle || 'مدخل بيانات', // This should come from user profile API
      Type: SickLeaveType.PDF, // Default to PDF, can be changed based on requirements
      DOB: userProfile?.DOB || '12/12/2005', // This should come from user profile API
      MobileNO: userProfile?.MobileNO || '549933229', // This should come from user profile API
      Lang: userProfile?.Lang || 'ar', // This should come from user profile API or current language
      trnCodeCol: this.generateTransactionCode()
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post(this.API_URL, apiRequest, { headers }).pipe(
      map((response: any) => {
        return {
          success: true,
          message: 'Sick leave request submitted successfully',
          requestId: apiRequest.trnCodeCol,
          data: response
        };
      }),
      catchError((error) => {
        console.error('API Error:', error);
        return of({
          success: false,
          message: 'Failed to submit sick leave request',
          error: error.message
        });
      })
    );
  }

  /**
   * Get sick leave request history
   * @returns Observable of sick leave requests
   */
  getSickLeaveHistory(): Observable<SickLeaveRequest[]> {
    // TODO: Implement actual API call
    return of([]);
  }

  /**
   * Validate sick leave dates
   * @param startDate Start date of sick leave
   * @param endDate End date of sick leave
   * @returns Validation result
   */
  validateDates(startDate: string, endDate: string): { isValid: boolean; error?: string } {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();

    if (start > end) {
      return { isValid: false, error: 'Start date cannot be after end date' };
    }

    if (start < today) {
      return { isValid: false, error: 'Start date cannot be in the past' };
    }

    return { isValid: true };
  }

  private generateRequestId(): string {
    return 'SL' + Date.now().toString();
  }

  private generateTransactionCode(): string {
    return Date.now().toString();
  }

  /**
   * Get user profile data (placeholder - should be implemented based on your user service)
   * @returns Observable of user profile
   */
  getUserProfile(): Observable<any> {
    // TODO: Replace with actual user profile API call
    return of({
      IdNumber: '1132006642',
      FirstName: 'رائد',
      LastName: 'الخطاف',
      WorkLocation: 'شركة كواسب للمقاولات',
      JobTitle: 'مدخل بيانات',
      DOB: '12/12/2005',
      MobileNO: '549933229',
      Lang: 'ar'
    });
  }
}