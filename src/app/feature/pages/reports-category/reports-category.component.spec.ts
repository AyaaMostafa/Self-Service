import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportsCategoryComponent } from './reports-category.component';

describe('ReportsCategoryComponent', () => {
  let component: ReportsCategoryComponent;
  let fixture: ComponentFixture<ReportsCategoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportsCategoryComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ReportsCategoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
