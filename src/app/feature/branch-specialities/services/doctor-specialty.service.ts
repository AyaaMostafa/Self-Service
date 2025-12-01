import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { ApiResponse } from '../models/api-response';
import { Specialty } from '../models/specialty';

@Injectable({
  providedIn: 'root'
})
export class DoctorSpecialtyService {

  private baseUrl = environment.DOCTOR_SPECIALITY_API;

  constructor(private http: HttpClient) {}

  getByBranchId(branchId: number) {
    return this.http.get<ApiResponse<Specialty>>(
      `${this.baseUrl}/GetByBranchId/${branchId}`
    );
  }

  getById(id: number) {
    return this.http.get<ApiResponse<Specialty>>(
      `${this.baseUrl}/GetById/${id}`
    );
  }
}


