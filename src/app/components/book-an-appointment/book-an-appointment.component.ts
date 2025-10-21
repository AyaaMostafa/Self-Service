import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Location } from '@angular/common';

import { Router } from '@angular/router';
import { Speciality } from '../../interfaces/speciality';
import { Doctor } from '../../interfaces/doctor';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-book-an-appointment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './book-an-appointment.component.html',
  styleUrls: ['./book-an-appointment.component.css']
})
export class BookAnAppointmentComponent {

  specialities: Speciality[] = [];
  doctors: Doctor[] = [];

  model = {
    specialityId: null as number | null,
    doctorId: null as number | null
  };

  constructor(
    private location: Location,
    private bookingService: BookingService,
    private router: Router
  ) {}

  ngOnInit() {
    this.specialities = this.bookingService.getSpecialities();
  }

  onSpecialityChange() {
    if (this.model.specialityId) {
      this.doctors = this.bookingService.getDoctorsWithSpecialityId(this.model.specialityId);
      this.model.doctorId = null; // reset doctor
    } else {
      this.doctors = [];
    }
  }

  goBack() {
    this.location.back();
  }

  onSubmit(form: NgForm) {
    if (form.valid) {
      const speciality = this.specialities.find(s => s.id === this.model.specialityId);
      const doctor = this.doctors.find(d => d.id === this.model.doctorId);

      
      this.router.navigate(['/appointment-summary'], {
        state: { specialityName: speciality?.name, doctorName: doctor?.name }
      });
    } else {
      console.log('Form invalid ❌');
    }
  }
}
