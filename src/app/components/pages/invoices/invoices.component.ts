import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-invoices',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './invoices.component.html',
  styleUrl: './invoices.component.css'
})
export class InvoicesComponent {
constructor(private location: Location) {}

  goBack() {
    this.location.back();
  }
}
