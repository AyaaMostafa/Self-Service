import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BranchSpecialitiesComponent } from './pages/branch-specialities/branch-specialities.component';

const routes: Routes = [
  {
    path: '',
    component: BranchSpecialitiesComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BranchSpecialitiesRoutingModule { }
