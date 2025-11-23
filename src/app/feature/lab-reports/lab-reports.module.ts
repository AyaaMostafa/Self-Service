import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';

import { LabReportsRoutingModule } from './lab-reports-routing.module';
import { LabReportsService } from './services/lab-reports.service';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    TranslateModule,
    LabReportsRoutingModule
  ],
  providers: [
    LabReportsService
  ]
})
export class LabReportsModule { }
