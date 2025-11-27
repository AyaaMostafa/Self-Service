import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MedicalApprovalsService } from '../../services/medical-approvals.service';
import { ApprovalData } from '../../model/medical-approvals.model';
import { TranslationService } from '../../../../core/services/translation.service';

@Component({
  selector: 'app-medical-approvals',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './medical-approvals.component.html',
  styleUrls: ['./medical-approvals.component.css']
})
export class MedicalApprovalsComponent implements OnInit {
  approvals: ApprovalData[] = [];
  isLoading = false;
  errorMessage = '';
  currentLang = 'ar';
  patientName = '';

  constructor(
    private approvalsService: MedicalApprovalsService,
    private router: Router,
    private translationService: TranslationService
  ) {
    this.currentLang = this.translationService.getCurrentLang();
    this.translationService.currentLang$.subscribe(lang => {
      this.currentLang = lang;
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      this.updatePatientName();
    });
  }

  ngOnInit(): void {
    this.updatePatientName();
    this.loadApprovals();
  }

  loadApprovals(): void {
    // Get patient ID from localStorage (using identityNo as patientId)
    const patientId = localStorage.getItem('identityNo') || '';
    
    if (!patientId) {
      this.errorMessage = this.translationService.translate('MEDICAL_APPROVALS_PAGE.NO_FILE_NUM');
      console.error('⚠️ No identityNo found in localStorage');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.approvalsService.getPatientApprovals(patientId).subscribe({
      next: (response) => {
        console.log('✅ Approvals loaded:', response);
        this.approvals = response.data || [];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading approvals:', error);
        this.errorMessage = error;
        this.isLoading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'status-approved';
      case 'pending':
        return 'status-pending';
      case 'rejected':
        return 'status-rejected';
      default:
        return '';
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  retryLoad(): void {
    this.loadApprovals();
  }

  updatePatientName(): void {
    if (this.currentLang === 'ar') {
      this.patientName = localStorage.getItem('userNameAR') || 'المريض';
    } else {
      this.patientName = localStorage.getItem('userNameEN') || 'Patient';
    }
  }
}
