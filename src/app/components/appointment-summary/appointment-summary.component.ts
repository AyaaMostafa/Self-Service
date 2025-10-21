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
  bookingNumber: string | null = null;
  isConfirmed = false;

  constructor(private router: Router) {
    const nav = this.router.getCurrentNavigation();
    const state = nav?.extras.state as { specialityName?: string; doctorName?: string };
    this.specialityName = state?.specialityName ?? '';
    this.doctorName = state?.doctorName ?? '';
  }

  confirmBooking() {
    this.bookingNumber = Math.floor(100000 + Math.random() * 900000).toString(); 
    this.isConfirmed = true;
  }

  goToMainMenu() {
    this.router.navigate(['/dashboard']); 
  }
}
