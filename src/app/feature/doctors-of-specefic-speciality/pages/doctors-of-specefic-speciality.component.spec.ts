import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorsOfSpeceficSpecialityComponent } from './doctors-of-specefic-speciality.component';

describe('DoctorsOfSpeceficSpecialityComponent', () => {
  let component: DoctorsOfSpeceficSpecialityComponent;
  let fixture: ComponentFixture<DoctorsOfSpeceficSpecialityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DoctorsOfSpeceficSpecialityComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(DoctorsOfSpeceficSpecialityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
