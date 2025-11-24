import { NgModule } from '@angular/core';               // For creating Angular modules
import { RouterModule, Routes } from '@angular/router'; // For defining navigation routes
import { SickLeaveComponent } from './pages/sick-leave/sick-leave.component';  // Our component to display

const routes: Routes = [
  {
    path: '',// Empty path means this is the default route when someone visits /SickLeave
    component: SickLeaveComponent 
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SickLeaveRoutingModule { }
