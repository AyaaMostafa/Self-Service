import { Routes } from '@angular/router';
import { DashboardComponent } from './components/pages/dashboard/dashboard.component';
import { LoginComponent } from './components/pages/login/login.component';
import { InvoicesComponent } from './components/pages/invoices/invoices.component';
import { MedicalApprovalsComponent } from './components/pages/medical-approvals/medical-approvals.component';
import { RegisterPatientComponent } from './components/pages/register-patient/register-patient.component';
import { MedicalReportsComponent } from './components/pages/medical-reports/medical-reports.component';

import { AppointmentSummaryComponent } from './components/appointment-summary/appointment-summary.component';
import { BookAnAppointmentComponent } from './components/book-an-appointment/book-an-appointment.component.spec';
import { SickLeaveComponent } from './components/sick-leave/sick-leave.component';
import { SelectApproachComponent } from './components/select-approach/select-approach.component';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'registerpatient', component: RegisterPatientComponent },
    { path: 'dashboard', component: DashboardComponent },
    { path: 'invoices', component: InvoicesComponent },
    { path: 'medicalapprovals', component: MedicalApprovalsComponent },
    { path: 'medicalreports', component: MedicalReportsComponent },
    { path: 'BookAppointment', component: BookAnAppointmentComponent },
    { path: 'SelectApproach', component: SelectApproachComponent },
    { path: 'SickLeave', component: SickLeaveComponent },
    { path: 'appointment-summary', component: AppointmentSummaryComponent },
    { path: '**', redirectTo: 'login' }
];

