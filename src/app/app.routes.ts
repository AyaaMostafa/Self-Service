import { Routes } from '@angular/router';
import { DashboardComponent } from './components/pages/dashboard/dashboard.component';
import { InvoicesComponent } from './components/pages/invoices/invoices.component';
import { MedicalApprovalsComponent } from './components/pages/medical-approvals/medical-approvals.component';
import { RegisterPatientComponent } from './components/pages/register-patient/register-patient.component';
import { MedicalReportsComponent } from './components/pages/medical-reports/medical-reports.component';
import { AppointmentSummaryComponent } from './components/appointment-summary/appointment-summary.component';
import { BookAnAppointmentComponent } from './components/book-an-appointment/book-an-appointment.component';
import { SickLeaveComponent } from './components/sick-leave/sick-leave.component';
import { SelectApproachComponent } from './components/select-approach/select-approach.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'registerpatient', component: RegisterPatientComponent },
  { path: 'invoices', component: InvoicesComponent },
  { path: 'medicalapprovals', component: MedicalApprovalsComponent },
  { path: 'medicalreports', component: MedicalReportsComponent },
  { path: 'BookAppointment', component: BookAnAppointmentComponent },
  { path: 'SelectApproach', component: SelectApproachComponent },
  { path: 'SickLeave', component: SickLeaveComponent },
  { path: 'appointment-summary', component: AppointmentSummaryComponent },
  { path: '**', redirectTo: 'dashboard' }
];
