import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedicalApprovalsComponent } from './medical-approvals.component';

describe('MedicalApprovalsComponent', () => {
  let component: MedicalApprovalsComponent;
  let fixture: ComponentFixture<MedicalApprovalsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedicalApprovalsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(MedicalApprovalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
