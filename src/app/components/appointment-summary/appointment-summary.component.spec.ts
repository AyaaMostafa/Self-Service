import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-appointment-summary',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './appointment-summary.component.html',
  styleUrls: ['./appointment-summary.component.css']
})
export class AppointmentSummaryComponent {
  specialityName: string = '';
  doctorName: string = '';
  phoneNumber: string = '99999999'; // رقم افتراضي مؤقت
  isConfirmed = false;
  bookingNumber: number | null = null;

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras.state as { specialityName?: string; doctorName?: string };
    this.specialityName = state?.specialityName ?? '';
    this.doctorName = state?.doctorName ?? '';
  }

  confirmBooking() {
    this.bookingNumber = Math.floor(100000 + Math.random() * 900000); // رقم عشوائي من 6 أرقام
    this.isConfirmed = true;
  }

  goBack() {
    this.router.navigate(['/']);
  }
}
