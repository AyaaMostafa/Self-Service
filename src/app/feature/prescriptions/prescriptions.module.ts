import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';

import { PrescriptionsRoutingModule } from './prescriptions-routing.module';
import { PrescriptionsService } from './services/prescriptions.service';

@NgModule({
  declarations: [
    // Page component is standalone; no declarations here
  ],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    TranslateModule,
    PrescriptionsRoutingModule
  ],
  providers: [
    PrescriptionsService
  ]
})
export class PrescriptionsModule { }
