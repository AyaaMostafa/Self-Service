import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SickLeaveComponent } from './pages/sick-leave/sick-leave.component';

const routes: Routes = [
  {
    path: '',
    component: SickLeaveComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SickLeaveRoutingModule { }