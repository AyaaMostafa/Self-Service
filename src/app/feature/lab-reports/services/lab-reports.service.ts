import { Injectable } from '@angular/core';
import { ReportsService } from '../../..//core/services/reports.service';
import { Observable } from 'rxjs';
import { ReportSummary } from '../model/report.model';

@Injectable({ providedIn: 'root' })
export class LabReportsService {
  constructor(private coreReports: ReportsService) {}

  getReports(fromDate: string, toDate: string): Observable<any> {
    return this.coreReports.getReports('L', fromDate, toDate);
  }

  sendToWhatsApp(report: ReportSummary): Observable<any> {
    return this.coreReports.sendReportToWhatsApp(report);
  }
}
