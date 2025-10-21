import { Location } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-medical-approvals',
  standalone: true,
  imports: [],
  templateUrl: './medical-approvals.component.html',
  styleUrl: './medical-approvals.component.css'
})
export class MedicalApprovalsComponent {
constructor(private location: Location) {}

  goBack() {
    this.location.back();
  }
}
