import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';

import { SickLeaveRoutingModule } from './sick-leave-routing.module';
import { SickLeaveComponent } from './pages/sick-leave/sick-leave.component';
import { SickLeaveService } from './services/sick-leave.service';

@NgModule({
  declarations: [
    // Note: SickLeaveComponent is standalone, so we don't declare it here
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    TranslateModule,
    SickLeaveRoutingModule
  ],
  providers: [
    SickLeaveService
  ]
})
export class SickLeaveModule { }