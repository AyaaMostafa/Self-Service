// Import statements - these bring in code from other files that we need
import { Injectable } from '@angular/core';  // Makes this class available for dependency injection
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';  // For making API calls
import { Observable, throwError } from 'rxjs';  // For handling asynchronous operations
import { catchError, map, retry } from 'rxjs/operators';  // For processing API responses
import { SickLeaveRequest, SickLeaveResponse, Doctor } from '../model/sick-leave.model';  // Our data models

// @Injectable decorator tells Angular this class can be injected into other components
// providedIn: 'root' means this service is available throughout the entire app
@Injectable({
  providedIn: 'root'
})
export class SickLeaveService {
  // Updated API endpoint to use the new GetDoctorsAllNames endpoint that returns DoctorNamesDto
  private doctorsApiUrl = 'http://appointment.rsys.life:85/api/Doctors/GetDoctorsAllNames?appId=1&branchId=0';
  private sickLeaveApiUrl = 'http://appointment.rsys.life:85/api/SickLeave'; // Base URL for sick leave operations

  // Constructor runs when this service is created
  // We inject HttpClient so we can make API calls
  constructor(private http: HttpClient) {}

  /**
   * Method to get all doctors from the new API endpoint
   * Returns an Observable with doctors containing English and Arabic names from DoctorNamesDto
   */
  getDoctors(): Observable<Doctor[]> {
    // Create HTTP headers (metadata about our request)
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'  // Tell server we're sending/expecting JSON data
    });

    // Make HTTP GET request to the new doctors API endpoint
    return this.http.get<any[]>(this.doctorsApiUrl, { headers })
      .pipe(
        retry(2), // If request fails, try again up to 2 more times
        map((response: any) => {
          // Process the response data from the new DoctorNamesDto format
          // Each doctor object now has: { engName: string, arbName: string }
          console.log('Raw API Response:', response); // Debug log to see what we get
          
          if (Array.isArray(response)) {
            // Transform the DoctorNamesDto array to our Doctor interface
            return response.map((doctorDto: any) => ({
              engName: doctorDto.engName || '',
              arbName: doctorDto.arbName || '',
              // Create a display name combining both languages for the dropdown
              displayName: this.createDisplayName(doctorDto.engName, doctorDto.arbName)
            }));
          } else if (response && response.data && Array.isArray(response.data)) {
            // If doctors are nested inside a 'data' property, extract and transform them
            return response.data.map((doctorDto: any) => ({
              engName: doctorDto.engName || '',
              arbName: doctorDto.arbName || '',
              displayName: this.createDisplayName(doctorDto.engName, doctorDto.arbName)
            }));
          } else {
            // If response format is unexpected, log warning and return empty array
            console.warn('Unexpected API response format:', response);
            return [];
          }
        }),
        catchError(this.handleError)  // If anything goes wrong, handle the error
      );
  }

  /**
   * Helper method to create a user-friendly display name from English and Arabic names
   */
  private createDisplayName(engName: string | null, arbName: string | null): string {
    if (engName && arbName) {
      // If both names exist, show: "English Name (Arabic Name)"
      return `${engName} (${arbName})`;
    } else if (engName) {
      // If only English name exists
      return engName;
    } else if (arbName) {
      // If only Arabic name exists
      return arbName;
    } else {
      // If neither name exists (shouldn't happen but good to handle)
      return 'Unknown Doctor';
    }
  }

  /**
   * Method to submit a sick leave request to the server
   * Takes a SickLeaveRequest object and returns the server's response
   */
  submitSickLeaveRequest(request: SickLeaveRequest): Observable<SickLeaveResponse> {
    // Create HTTP headers for the request
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'  // Tell server we're sending JSON data
    });

    // Add patient ID to the request (get it from browser's local storage)
    const requestWithPatient = {
      ...request,  // Copy all properties from the original request
      patientId: parseInt(localStorage.getItem('patientId') || '0', 10)  // Add patient ID
    };

    console.log('Submitting sick leave request:', requestWithPatient); // Debug log

    // Make HTTP POST request to submit the sick leave request
    return this.http.post<SickLeaveResponse>(this.sickLeaveApiUrl, requestWithPatient, { headers })
      .pipe(
        catchError(this.handleError)  // Handle any errors that occur
      );
  }

  /**
   * Method to get a patient's sick leave history
   * Takes a patient ID and returns all their previous sick leave requests
   */
  getSickLeaveHistory(patientId: number): Observable<SickLeaveResponse[]> {
    // Create HTTP headers
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    // Make HTTP GET request to get patient's sick leave history
    // We add the patient ID to the URL: /api/SickLeave/123
    return this.http.get<SickLeaveResponse[]>(`${this.sickLeaveApiUrl}/${patientId}`, { headers })
      .pipe(
        catchError(this.handleError)  // Handle any errors
      );
  }

  /**
   * Private method to handle HTTP errors in a user-friendly way
   * This method converts technical error messages into messages users can understand
   */
  private handleError = (error: HttpErrorResponse) => {
    let errorMessage = 'An unknown error occurred!';  // Default error message
    
    // Check what type of error occurred
    if (error.error instanceof ErrorEvent) {
      // Client-side error (like no internet connection)
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error (the API returned an error status code)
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
          errorMessage = 'Access denied. You do not have permission to perform this action.';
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
    
    // Log the full error details to the browser console for debugging
    console.error('API Error:', error);
    // Return the user-friendly error message
    return throwError(() => errorMessage);
  };
}