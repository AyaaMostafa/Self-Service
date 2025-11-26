import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MedicalApprovalsComponent } from './pages/medical-approvals/medical-approvals.component';

const routes: Routes = [
  { path: '', component: MedicalApprovalsComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MedicalApprovalsRoutingModule { }
