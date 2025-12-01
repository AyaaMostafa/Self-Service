import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { ApiResponse } from '../models/api-response';
import { Specialty } from '../models/specialty';

@Injectable({
  providedIn: 'root'
})
export class BranchSpecialitiesService {
  // Use environment key that exists: DOCTOR_SPECIALITY_API
  private readonly API_URL = environment.DOCTOR_SPECIALITY_API;

  constructor(private http: HttpClient) { }

  /**
   * Fetch list of specialties for a branch or all specialties.
   * The backend returns an ApiResponse<T> shape — see `models/api-response.ts`.
   * Authentication: do NOT add Authorization header here; the global
   * `AuthInterceptor` will attach the Bearer token automatically.
   */

  fetchSpecialities(appId: number = 1, branchId: number = 1): Observable<ApiResponse<Specialty[]> | null> {

    const url = `${this.API_URL}/GetAll?appId=${appId}&branchId=${branchId}`;

    return this.http.get<ApiResponse<Specialty[]>>(url).pipe(
      catchError(err => {
        console.error('BranchSpecialitiesService.fetchSpecialities error', err);
        return of(null);
      })
    );
  }
    getById(id: number) {
    return this.http.get<ApiResponse<Specialty>>(
      `${this.API_URL}/GetById/${id}`
    );}
}
