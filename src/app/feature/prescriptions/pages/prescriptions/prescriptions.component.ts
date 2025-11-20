import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { PrescriptionsService } from '../../services/prescriptions.service';
import { PrescriptionsRequest, PrescriptionItem } from '../../model/prescriptions.model';
import { Router } from '@angular/router';
import { TranslationService } from '../../../../core/services/translation.service';

@Component({
  selector: 'app-prescriptions',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './prescriptions.component.html',
  styleUrls: ['./prescriptions.component.css']
})
export class PrescriptionsComponent {
  isLoading = false;
  items: PrescriptionItem[] = [];
  currentLang = 'ar';

  model: PrescriptionsRequest = {
    patientId: '',
    respCenterType: 'P',
    fromDate: '',
    toDate: ''
  };

  constructor(
    private service: PrescriptionsService,
    private router: Router,
    private translationService: TranslationService
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    });
  }

  onSubmit(form: NgForm) {
    if (!form.valid) {
      alert('Please fill required fields');
      return;
    }

    this.isLoading = true;
    this.items = [];

    this.service.fetchPrescriptions(this.model).subscribe({
      next: (resp) => {
        if (resp && resp.code === 200) {
          this.items = resp.data || [];
        } else if (resp) {
          alert(resp.error_message || 'API returned an error');
        } else {
          alert('Failed to fetch prescriptions');
        }
      },
      error: (err) => {
        console.error(err);
        alert('Network or server error');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}
