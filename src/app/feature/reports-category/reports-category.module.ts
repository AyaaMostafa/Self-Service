import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';

import { ReportsCategoryRoutingModule } from './reports-category-routing.module';
import { ReportsCategoryService } from './services/reports-category.service';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    TranslateModule,
    ReportsCategoryRoutingModule
  ],
  providers: [
    ReportsCategoryService
  ]
})
export class ReportsCategoryModule { }
