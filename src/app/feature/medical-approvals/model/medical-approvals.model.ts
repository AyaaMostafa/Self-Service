export interface PatientApprovalsRequest {
  patientId: string;
}

export interface ApprovalData {
  PatEngName: string;
  PatArbName: string;
  DocEngName: string;
  DocArbName: string;
  SpecArbName: string;
  SpecEngName: string;
  ApprovalNum: string;
  ServiceName: string;
  ApprovalStatus: string;
  Msg: string;
  ApprovalExpiryDate: string | null;
  ProfilePhoto: string | null;
}

export interface PatientApprovalsResponse {
  request_id: string;
  code: number;
  error_message: string;
  totalpage: number;
  data: ApprovalData[];
}
