import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelectApproachComponent } from './select-approach.component';

describe('SelectApproachComponent', () => {
  let component: SelectApproachComponent;
  let fixture: ComponentFixture<SelectApproachComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectApproachComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SelectApproachComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
