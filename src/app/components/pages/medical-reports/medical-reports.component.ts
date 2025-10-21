import { Location } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-medical-reports',
  standalone: true,
  imports: [],
  templateUrl: './medical-reports.component.html',
  styleUrl: './medical-reports.component.css'
})
export class MedicalReportsComponent {
  constructor(private location: Location) {}
  goBack() {
    this.location.back();
  }
}
