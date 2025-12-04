import { CommonModule } from "@angular/common";
import { Component, OnInit, OnDestroy } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { TranslateModule } from "@ngx-translate/core";
import { Subscription } from 'rxjs';
import { TranslationService } from '../../../../core/services/translation.service';
import { Router } from '@angular/router';
import { Specialty } from "../../models/specialty";
import { BranchSpecialitiesService } from "../../services/branch-specialities.service";

@Component({
  selector: 'app-branch-specialities',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule
  ],
  templateUrl: './branch-specialities.component.html',
  styleUrls: ['./branch-specialities.component.css']
})
export class BranchSpecialitiesComponent implements OnInit, OnDestroy {

  specialities: Specialty[] = [];
  loading = false;
  currentLanguage: string = 'en';
  private langSub?: Subscription;

  constructor(
    private svc: BranchSpecialitiesService,
    private translationService: TranslationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.currentLanguage = this.translationService.getCurrentLang();
    this.langSub = this.translationService.currentLang$.subscribe(lang => {
      this.currentLanguage = lang;
    });
    this.load();
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
  }

  load(): void {
    this.loading = true;
    this.svc.fetchSpecialities().subscribe(resp => {
      this.loading = false;
      this.specialities = resp?.data || [];
    console.log('BranchSpecialitiesComponent.load specialities', this.specialities);
    });
  }

  goToSpecialty(id: number): void {
    this.router.navigate(['/Specialties', id]);
  }
}
