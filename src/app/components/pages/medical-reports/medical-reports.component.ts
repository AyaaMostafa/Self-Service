import { Location } from '@angular/common';
import { Component } from '@angular/core';
import Swal from 'sweetalert2';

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
  printReport(fileName: string) {
    const pdfUrl = `assets/reports/${fileName}`;
    window.open(pdfUrl, '_blank'); 
  }

  downloadReport() {
    Swal.fire({
      icon: 'success',
      title: 'تم الإرسال بنجاح',
      text: 'تم إرسال التقرير إلى رقم الهاتف المسجل لدينا.',
      confirmButtonText: 'حسناً',
      confirmButtonColor: '#198754',
      timer: 2500
    });
  }
}
