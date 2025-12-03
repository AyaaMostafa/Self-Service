import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { TranslationService } from '../../../core/services/translation.service';
import { Doctor } from '../../branch-specialities/models/doctor';
import { DoctorSpecialtyService } from '../../branch-specialities/services/doctor-specialty.service';
import { BranchSpecialitiesService } from '../../branch-specialities';

@Component({
  selector: 'app-doctors-of-specefic-speciality',
  standalone: true,
  imports: [CommonModule, RouterModule, TranslateModule],
  templateUrl: './doctors-of-specefic-speciality.component.html',
  styleUrls: ['./doctors-of-specefic-speciality.component.css']
})
export class DoctorsOfSpeceficSpecialityComponent implements OnInit {

  doctors: Doctor[] = [];
  specialtyName: string = '';
  specialtyEngName: string = '';
  specialtyArbName: string = '';
  currentLanguage: string = 'en';
  private langSub?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private specialtyService: BranchSpecialitiesService
    , private translationService: TranslationService
  ) {}

  ngOnInit(): void {
    this.currentLanguage = this.translationService.getCurrentLang();
    this.langSub = this.translationService.currentLang$.subscribe(lang => {
      this.currentLanguage = lang;
      this.updateSpecialtyName();
    });
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.specialtyService.getById(id).subscribe(res => {
      if (res && res.data) {
        this.doctors = res.data.doctors || [];
        console.log('DoctorsOfSpeceficSpecialityComponent.load doctors', this.doctors);
        this.specialtyArbName = res.data.arbName || '';
        this.specialtyEngName = res.data.engName || '';
        this.updateSpecialtyName();
      } else {
        this.doctors = [];
        this.specialtyName = '';
      }
    }, err => {
      console.error('Failed to load specialty details', err);
      this.doctors = [];
      this.specialtyName = '';
    });
  }

  updateSpecialtyName(): void {
    this.specialtyName = this.currentLanguage === 'ar' ? (this.specialtyArbName || '') : (this.specialtyEngName || '');
  }

  ngOnDestroy(): void {
    this.langSub?.unsubscribe();
  }

}
