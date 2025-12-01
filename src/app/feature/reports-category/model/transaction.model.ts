export interface TransactionServiceDetail {
  dtlID?: number;
  serviceArbName?: string;
  serviceEngName?: string;
}

export interface TransactionData {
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
  transDate?: string; // ISO datetime string
  amount?: number;
  report_spName?: string;
  rptId?: string;
  transDtl?: TransactionServiceDetail[];
}

export interface TransactionResponse {
  request_id?: string;
  code?: number;
  error_message?: string;
  totalpage?: number;
  data?: TransactionData[];
}

export interface TransactionRequest {
  patientID: string; // fileNum or doid
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  respCenterType: 'L' | 'R' | 'P'; // L=Lab, R=Radiology, P=Prescription
}
