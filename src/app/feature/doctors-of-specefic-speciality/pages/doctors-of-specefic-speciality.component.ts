import { Component, OnInit } from '@angular/core';
import { Doctor } from '../../sick-leave';
import { ActivatedRoute } from '@angular/router';
import { DoctorSpecialtyService } from '../../branch-specialities/services/doctor-specialty.service';

@Component({
  selector: 'app-doctors-of-specefic-speciality',
  standalone: true,
  imports: [],
  templateUrl: './doctors-of-specefic-speciality.component.html',
  styleUrl: './doctors-of-specefic-speciality.component.css'
})
export class DoctorsOfSpeceficSpecialityComponent implements OnInit {

  doctors: Doctor[] = [];
  specialtyName: string = '';

  constructor(
    private route: ActivatedRoute,
    private specialtyService: DoctorSpecialtyService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    this.specialtyService.getById(id).subscribe(res => {
      this.doctors = res.data.doctors;
      this.specialtyName = res.data.arbName;
    });
  }

}
