import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchSpecialitiesComponent } from './pages/branch-specialities/branch-specialities.component';

const routes: Routes = [
  {
    path: '',
    component: BranchSpecialitiesComponent
  }
  ,
  {
    path: ':id',
    loadComponent: () => import('../doctors-of-specefic-speciality/pages/doctors-of-specefic-speciality.component').then(m => m.DoctorsOfSpeceficSpecialityComponent)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BranchSpecialitiesRoutingModule { }
