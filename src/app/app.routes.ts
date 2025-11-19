import { Routes } from '@angular/router';
import { InvoicesComponent } from './components/pages/invoices/invoices.component';
import { MedicalApprovalsComponent } from './components/pages/medical-approvals/medical-approvals.component';
import { RegisterPatientComponent } from './components/pages/register-patient/register-patient.component';
import { MedicalReportsComponent } from './components/pages/medical-reports/medical-reports.component';
import { AppointmentSummaryComponent } from './components/appointment-summary/appointment-summary.component';
import { SelectApproachComponent } from './components/select-approach/select-approach.component';
import { DashboardComponent } from './feature/pages/dashboard/dashboard.component';
import { BookAnAppointmentComponent } from './feature/book-appointment/pages/book-an-appointment/book-an-appointment.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'registerpatient', component: RegisterPatientComponent },
  { path: 'invoices', component: InvoicesComponent },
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
