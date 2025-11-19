import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { PrescriptionsService } from './prescriptions.service';
import { PrescriptionsRequest } from '../model/prescriptions.model';
import { environment } from '../../../../environments/environment';

describe('PrescriptionsService', () => {
  let service: PrescriptionsService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PrescriptionsService]
    });
    service = TestBed.inject(PrescriptionsService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call API with correct headers and body', () => {
    const reqBody: PrescriptionsRequest = {
      patientId: '47482',
      respCenterType: 'P',
      fromDate: '2025-01-01',
      toDate: '2025-06-01'
    };

    service.fetchPrescriptions(reqBody).subscribe(resp => {
      expect(resp).toBeTruthy();
      if (resp) {
        expect(resp.code).toBe(200);
        expect(Array.isArray(resp.data)).toBeTrue();
      }
    });

    const req = httpMock.expectOne(environment.PHARMACY_API_URL);
    expect(req.request.method).toBe('POST');
    // Check headers
    expect(req.request.headers.get('Authorization')).toBe(environment.PHARMACY_API_AUTH || '');
    expect(req.request.headers.get('Connection-Type')).toBe('mobile');
    // Response mock
    req.flush({
      request_id: 'abc',
      code: 200,
      error_message: '',
      totalpage: 0,
      data: []
    });
  });

});
