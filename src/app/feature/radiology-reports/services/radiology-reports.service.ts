import { Injectable } from '@angular/core';
import { ReportsService } from '../../..//core/services/reports.service';
import { Observable } from 'rxjs';
import { RadiologyReportSummary } from '../model/report.model';

@Injectable({ providedIn: 'root' })
export class RadiologyReportsService {
  constructor(private coreReports: ReportsService) {}

  getReports(fromDate: string, toDate: string): Observable<any> {
    return this.coreReports.getReports('R', fromDate, toDate);
  }

  sendToWhatsApp(report: RadiologyReportSummary): Observable<any> {
    return this.coreReports.sendReportToWhatsApp(report);
  }
}
