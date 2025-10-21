import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-select-approach',
  standalone: true,
  imports: [],
  templateUrl: './select-approach.component.html',
  styleUrl: './select-approach.component.css'
})
export class SelectApproachComponent {
  constructor(private router: Router, private location: Location) {}

  goBack() {
    this.location.back();
  }
   goToInvoices() {
      this.router.navigate(['/invoices']);
    }
     goToBookAnAppointment() {
    this.router.navigate(['/BookAppointment']);
  }
  goToFaceAnalysis() {
  this.router.navigate(['/appointment-summary'], {
    state: {
      doctorName: 'تحليل الوجه',
      specialityName: 'جلدية'
    }
  });
}

}
