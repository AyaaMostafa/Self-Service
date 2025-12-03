export interface TransactionsRequest {
  patientID: string; // backend expects patientID
  fromDate: string; // YYYY-MM-DD
  toDate: string;   // YYYY-MM-DD
}

export interface TransactionItem {
  thID: number;
  transNum: number;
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
  transDate?: string; // ISO datetime
  report_spName?: string;
  rptId?: string;
  amount?: number;
}

export interface TransactionsResponse {
  request_id: string;
  code: number;
  error_message?: string;
  totalpage?: number;
  data: TransactionItem[];
}
