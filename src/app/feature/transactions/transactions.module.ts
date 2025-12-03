import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TranslateModule } from '@ngx-translate/core';

import { TransactionsRoutingModule } from './transactions-routing.module';
import { TransactionsService } from './services/transactions.service';

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    FormsModule,
    HttpClientModule,
    TranslateModule,
    TransactionsRoutingModule
  ],
  providers: [TransactionsService]
})
export class TransactionsModule { }
