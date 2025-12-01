export interface TransactionDetail {
  dtlID?: number;
  serviceArbName?: string;
  serviceEngName?: string;
}

export interface ReportSummary {
  thID?: number;
  transNum?: number;
  doctorId?: number;
  doctorArbName?: string;
  doctorEngName?: string;
  patFileNum?: number;
  patEngName?: string;
  PatArbName?: string;
  respCenterArbName?: string;
  respCenterEngName?: string;
  paymethodEng?: string;
  paymethodArb?: string;
  transDate?: string;
  amount?: number;
  report_spName?: string;
  rptId?: string;
  transDtl?: TransactionDetail[];
}

export interface TransactionResponse {
  request_id?: string;
  code?: number;
  error_message?: string;
  totalpage?: number;
  data?: ReportSummary[];
}
