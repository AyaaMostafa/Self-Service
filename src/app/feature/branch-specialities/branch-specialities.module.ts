import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';
import { BranchSpecialitiesRoutingModule } from './branch-specialities-routing.module';
import { BranchSpecialitiesService } from './services/branch-specialities.service';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    TranslateModule,
    BranchSpecialitiesRoutingModule
  ],
  providers: [BranchSpecialitiesService]
})
export class BranchSpecialitiesModule { }
