import { Routes } from '@angular/router';
import { InvoicesComponent } from './components/pages/invoices/invoices.component';
import { MedicalApprovalsComponent } from './components/pages/medical-approvals/medical-approvals.component';
import { RegisterPatientComponent } from './components/pages/register-patient/register-patient.component';
import { MedicalReportsComponent } from './components/pages/medical-reports/medical-reports.component';
import { AppointmentSummaryComponent } from './components/appointment-summary/appointment-summary.component';
import { SelectApproachComponent } from './components/select-approach/select-approach.component';
import { DashboardComponent } from './feature/pages/dashboard/dashboard.component';
import { BookAnAppointmentComponent } from './feature/book-appointment/pages/book-an-appointment/book-an-appointment.component';
import { LabReportsComponent } from './feature/lab-reports/pages/lab-reports/lab-reports.component';
import { RadiologyReportsComponent } from './feature/radiology-reports/pages/radiology-reports/radiology-reports.component';
import { ReportsCategoryComponent } from './feature/reports-category/pages/reports-category/reports-category.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'registerpatient', component: RegisterPatientComponent },
  { path: 'invoices', component: InvoicesComponent },
   { path: 'medicalreports', component: ReportsCategoryComponent },
  { path: 'medicalreports/lab', component: LabReportsComponent },
  { path: 'medicalreports/radiology', component: RadiologyReportsComponent },
  { path: 'medicalapprovals', component: MedicalApprovalsComponent },
  { path: 'medicalreports', component: MedicalReportsComponent },
  { path: 'BookAppointment', component: BookAnAppointmentComponent },
  { path: 'SelectApproach', component: SelectApproachComponent },
  {
    path: 'SickLeave',
    loadChildren: () => import('./feature/sick-leave/sick-leave.module').then(m => m.SickLeaveModule)
  },
  {
    path: 'Prescriptions',
    loadChildren: () => import('./feature/prescriptions/prescriptions.module').then(m => m.PrescriptionsModule)
  },
  { path: 'appointment-summary', component: AppointmentSummaryComponent },
  { path: '**', redirectTo: 'dashboard' }
];
