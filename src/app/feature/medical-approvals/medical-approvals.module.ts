import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

import { MedicalApprovalsRoutingModule } from './medical-approvals-routing.module';
import { MedicalApprovalsService } from './services/medical-approvals.service';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    HttpClientModule,
    MedicalApprovalsRoutingModule
  ],
  providers: [
    MedicalApprovalsService
  ]
})
export class MedicalApprovalsModule { }
