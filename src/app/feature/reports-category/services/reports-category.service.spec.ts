import { TestBed } from '@angular/core/testing';
import { ReportsCategoryService } from './reports-category.service';

describe('ReportsCategoryService', () => {
  let service: ReportsCategoryService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [ReportsCategoryService] });
    service = TestBed.inject(ReportsCategoryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
