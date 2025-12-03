import { Routes } from '@angular/router';
import { RegisterPatientComponent } from './components/pages/register-patient/register-patient.component';
import { MedicalReportsComponent } from './components/pages/medical-reports/medical-reports.component';
import { AppointmentSummaryComponent } from './components/appointment-summary/appointment-summary.component';
import { DashboardComponent } from './feature/pages/dashboard/dashboard.component';
import { LabReportsComponent } from './feature/lab-reports/pages/lab-reports/lab-reports.component';
import { RadiologyReportsComponent } from './feature/radiology-reports/pages/radiology-reports/radiology-reports.component';
import { ReportsCategoryComponent } from './feature/reports-category/pages/reports-category/reports-category.component';


export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'registerpatient', component: RegisterPatientComponent },
   { path: 'medicalreports', component: ReportsCategoryComponent },
  { path: 'medicalreports/lab', component: LabReportsComponent },
  { path: 'medicalreports/radiology', component: RadiologyReportsComponent },

  {
    path: 'medicalapprovals',
    loadChildren: () => import('./feature/medical-approvals/medical-approvals.module').then(m => m.MedicalApprovalsModule)
  },
  { path: 'medicalreports', component: MedicalReportsComponent },
  {
    path: 'SickLeave',
    loadChildren: () => import('./feature/sick-leave/sick-leave.module').then(m => m.SickLeaveModule)
  },
  {
    path: 'Prescriptions',
    loadChildren: () => import('./feature/prescriptions/prescriptions.module').then(m => m.PrescriptionsModule)
  },
  {
    path: 'Transactions',
    loadChildren: () => import('./feature/transactions/transactions.module').then(m => m.TransactionsModule)
  },
    {
    path: 'Specialties',
    loadChildren: () => import('./feature/branch-specialities/branch-specialities.module').then(m => m.BranchSpecialitiesModule)
  },
  { path: 'appointment-summary', component: AppointmentSummaryComponent },
  { path: '**', redirectTo: 'dashboard' }
];
