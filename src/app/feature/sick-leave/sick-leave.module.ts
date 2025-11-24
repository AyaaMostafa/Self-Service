// Import statements - bringing in Angular modules (no component imports needed for standalone approach)
import { NgModule } from '@angular/core';                    // Decorator to create Angular modules
import { CommonModule } from '@angular/common';              // Basic Angular directives like *ngIf, *ngFor
import { ReactiveFormsModule, FormsModule } from '@angular/forms';  // For creating reactive forms
import { HttpClientModule } from '@angular/common/http';     // For making HTTP API calls
import { TranslateModule } from '@ngx-translate/core';       // For multi-language support

import { SickLeaveRoutingModule } from './sick-leave-routing.module';  // Our routing configuration
import { SickLeaveService } from './services/sick-leave.service';      // Our service for API calls

@NgModule({
  declarations: [
    // No components declared here - SickLeaveComponent is standalone and handles its own imports
  ],
  // imports: List of other modules whose features we want to use in this module
  imports: [
    CommonModule,              // Basic Angular features (ngIf, ngFor, etc.)
    ReactiveFormsModule,       // For reactive forms (FormBuilder, FormGroup, etc.)
    FormsModule,               // For template-driven forms (ngModel, etc.)
    HttpClientModule,          // For making HTTP requests to APIs
    TranslateModule,           // For translating text to different languages
    SickLeaveRoutingModule     // Our routing configuration
  ],
  // providers: Services that should be available for dependency injection in this module
  providers: [
    SickLeaveService
  ]
})
export class SickLeaveModule { }