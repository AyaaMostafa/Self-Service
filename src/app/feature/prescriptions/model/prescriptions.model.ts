export interface PrescriptionsRequest {
  patientId: string;
  respCenterType: string; // e.g. 'P'
  fromDate: string; // YYYY-MM-DD
  toDate: string;   // YYYY-MM-DD
}

export interface PrescriptionItem {
  requestNum: number;
  transDate: string; // ISO datetime string
  patientName: string;
  doctorEngName?: string;
  doctorArbName?: string;
  report_spName?: string;
  rptId?: string;
}

export interface PrescriptionsResponse {
  request_id: string;
  code: number;
  error_message: string;
  totalpage: number;
  data: PrescriptionItem[];
}
