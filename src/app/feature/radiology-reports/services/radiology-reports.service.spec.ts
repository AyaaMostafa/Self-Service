import { TestBed } from '@angular/core/testing';
import { RadiologyReportsService } from './radiology-reports.service';
import { ReportsService } from '../../../core/services/reports.service';

describe('RadiologyReportsService', () => {
  let service: RadiologyReportsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [RadiologyReportsService, ReportsService]
    });
    service = TestBed.inject(RadiologyReportsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
