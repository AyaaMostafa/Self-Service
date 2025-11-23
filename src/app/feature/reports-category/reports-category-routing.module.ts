import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReportsCategoryComponent } from './pages/reports-category/reports-category.component';

const routes: Routes = [
  {
    path: '',
    component: ReportsCategoryComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportsCategoryRoutingModule { }
