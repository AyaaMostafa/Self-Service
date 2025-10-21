import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { Location } from '@angular/common';

@Component({
  selector: 'app-sick-leave',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './sick-leave.component.html',
  styleUrls: ['./sick-leave.component.css']
})
export class SickLeaveComponent {

  model = {
    startDate: '',
    endDate: '',
    reason: '',
    doctor: '',
    pdfFile: null as File | null
  };

  constructor(private location: Location) {}

  goBack() {
    this.location.back();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    this.model.pdfFile = file ?? null;
  }

  onSubmit(form: NgForm) {
    if (form.valid) {
      console.log('Form submitted ✅', this.model);
      alert('تم إرسال النموذج بنجاح ✅');
      form.resetForm();
    } else {
      console.log('Form invalid ❌');
    }
  }
}
