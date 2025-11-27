import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SessionRenewModalComponent } from './session-renew-modal.component';

describe('SessionRenewModalComponent', () => {
  let component: SessionRenewModalComponent;
  let fixture: ComponentFixture<SessionRenewModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SessionRenewModalComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(SessionRenewModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
