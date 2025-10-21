import { Location } from '@angular/common';
import { Component } from '@angular/core';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [],
  templateUrl: './invoices.component.html',
  styleUrl: './invoices.component.css'
})
export class InvoicesComponent {
constructor(private location: Location) {}

  goBack() {
    this.location.back();
  }
}
