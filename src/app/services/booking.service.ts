// services/booking.service.ts
import { Injectable } from '@angular/core';
import { Speciality } from '../interfaces/speciality';
import { Doctor } from '../interfaces/doctor';

@Injectable({ providedIn: 'root' })
export class BookingService {

  private specialities: Speciality[] = [
    { id: 1, name: 'باطنة' },
    { id: 2, name: 'أنف وأذن' },
    { id: 3, name: 'عظام' }
  ];

  private doctors: Doctor[] = [
    { id: 1, name: 'د. أحمد', specialityId: 1 },
    { id: 2, name: 'د. علي', specialityId: 1 },
    { id: 3, name: 'د. محمد', specialityId: 2 },
    { id: 4, name: 'د. يوسف', specialityId: 3 }
  ];

  getSpecialities(): Speciality[] {
    return this.specialities;
  }

  getDoctorsWithSpecialityId(specialityId: number): Doctor[] {
    return this.doctors.filter(d => d.specialityId === specialityId);
  }
}
