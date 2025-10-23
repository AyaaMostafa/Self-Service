import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CarouselComponent } from '../../carousel/carousel/carousel.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, CarouselComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
constructor(private router: Router) {}

 goToInvoices() {
    this.router.navigate(['/invoices']);
  }

 goToMedicalApprovals() {
    this.router.navigate(['/medicalapprovals']);
  }
 goToMedicalReports() {
    this.router.navigate(['/medicalreports']);
  }
 goToSickLeave() {
    this.router.navigate(['/SickLeave']);
  }
 goToSelectApproch() {
    this.router.navigate(['/SelectApproach']);
  }
  
  logout() {
    this.router.navigateByUrl('/login');
  }
}
