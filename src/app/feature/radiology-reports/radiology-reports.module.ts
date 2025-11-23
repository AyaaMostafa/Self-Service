import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';

import { RadiologyReportsRoutingModule } from './radiology-reports-routing.module';
import { RadiologyReportsService } from './services/radiology-reports.service';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    TranslateModule,
    RadiologyReportsRoutingModule
  ],
  providers: [
    RadiologyReportsService
  ]
})
export class RadiologyReportsModule { }
