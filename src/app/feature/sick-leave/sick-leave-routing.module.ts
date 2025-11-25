import { NgModule } from '@angular/core';               // For creating Angular modules
import { RouterModule, Routes } from '@angular/router'; // For defining navigation routes
import { SickLeaveComponent } from './pages/sick-leave/sick-leave.component';  // Our component to display
import { CreateRequestComponent } from './pages/create-request/create-request.component';  // Create request component

const routes: Routes = [
  {
    path: '',// Empty path means this is the default route when someone visits /SickLeave
    component: SickLeaveComponent 
  },
  {
    path: 'create', // Route for creating a new sick leave request
    component: CreateRequestComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SickLeaveRoutingModule { }
