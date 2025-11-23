export interface RadiologyReportSummary {
  thID?: number;
  transNum?: number;
  transDate?: string;
  doctorId?: number;
  doctorEngName?: string;
  doctorArbName?: string;
  respCenterType?: 'L' | 'R';
  transDtl?: Array<{ serviceArbName?: string; serviceEngName?: string }>;
}
