import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { SickLeaveService } from './sick-leave.service';
import { SickLeaveType } from '../model/sick-leave.model';

describe('SickLeaveService', () => {
  let service: SickLeaveService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [SickLeaveService]
    });
    service = TestBed.inject(SickLeaveService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should validate dates correctly', () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const dayAfterTomorrow = new Date(today);
    dayAfterTomorrow.setDate(today.getDate() + 2);

    // Valid case
    const validResult = service.validateDates(
      tomorrow.toISOString().split('T')[0],
      dayAfterTomorrow.toISOString().split('T')[0]
    );
    expect(validResult.isValid).toBeTruthy();

    // Invalid case - end date before start date
    const invalidResult = service.validateDates(
      dayAfterTomorrow.toISOString().split('T')[0],
      tomorrow.toISOString().split('T')[0]
    );
    expect(invalidResult.isValid).toBeFalsy();
    expect(invalidResult.error).toContain('Start date cannot be after end date');
  });

  it('should submit sick leave request to API', () => {
    const request = {
      startDate: '2025-11-20',
      endDate: '2025-11-22',
      reason: 'Flu',
      doctor: 'Dr. Smith',
      pdfFile: null
    };

    const userProfile = {
      IdNumber: '1234567890',
      FirstName: 'أحمد',
      LastName: 'محمد',
      WorkLocation: 'الرياض',
      JobTitle: 'موظف',
      DOB: '01/01/1990',
      MobileNO: '501234567',
      Lang: 'ar'
    };

    service.submitSickLeaveRequest(request, userProfile).subscribe(response => {
      expect(response.success).toBeTruthy();
      expect(response.requestId).toBeDefined();
    });

    const req = httpMock.expectOne('https://saautomation.rsys.life/webhook/sickleaverequest');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.Type).toBe(SickLeaveType.PDF);
    expect(req.request.body.IdNumber).toBe('1234567890');
    
    // Mock successful response
    req.flush({ success: true });
  });

  it('should get user profile', () => {
    service.getUserProfile().subscribe(profile => {
      expect(profile.IdNumber).toBeDefined();
      expect(profile.FirstName).toBeDefined();
      expect(profile.Lang).toBe('ar');
    });
  });
});