import { TestBed } from '@angular/core/testing';
import { LabReportsService } from './lab-reports.service';
import { ReportsService } from '../../../core/services/reports.service';

describe('LabReportsService', () => {
  let service: LabReportsService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [LabReportsService, ReportsService]
    });
    service = TestBed.inject(LabReportsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
