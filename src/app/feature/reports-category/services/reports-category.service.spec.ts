import { TestBed } from '@angular/core/testing';
import { ReportsService } from './reports-category.service';

describe('ReportsCategoryService', () => {
  let service: ReportsService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [ReportsService] });
    service = TestBed.inject(ReportsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
