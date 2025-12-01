import { CommonModule } from "@angular/common";
import { Component, OnInit } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { TranslateModule } from "@ngx-translate/core";
import { RouterModule } from '@angular/router';
import { Specialty } from "../../models/specialty";
import { BranchSpecialitiesService } from "../../services/branch-specialities.service";

@Component({
  selector: 'app-branch-specialities',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    // RouterModule is required for `routerLink` in the template
    RouterModule
  ],
  templateUrl: './branch-specialities.component.html',
  styleUrls: ['./branch-specialities.component.css']
})
export class BranchSpecialitiesComponent implements OnInit {

  specialities: Specialty[] = [];
  loading = false;

  constructor(
    private svc: BranchSpecialitiesService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.svc.fetchSpecialities().subscribe(resp => {
      this.loading = false;
      this.specialities = resp?.data || [];
    console.log('BranchSpecialitiesComponent.load specialities', this.specialities);
    });
  }
}
