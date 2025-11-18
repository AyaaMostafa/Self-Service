export interface SickLeaveRequest {
  id?: string;
  startDate: string;
  endDate: string;
  reason: string;
  doctor: string;
  pdfFile?: File | null;
  status?: SickLeaveStatus;
  submittedAt?: Date;
}

export interface SickLeaveApiRequest {
  IdNumber: string;
  FirstName: string;
  LastName: string;
  WorkLocation: string;
  JobTitle: string;
  Type: string; // '1' for PDF, '2' for Sehaty
  DOB: string;
  MobileNO: string;
  Lang: string;
  trnCodeCol: string;
}

export enum SickLeaveType {
  PDF = '1',
  SEHATY = '2'
}

export enum SickLeaveStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled'
}

export interface SickLeaveResponse {
  success: boolean;
  message: string;
  requestId?: string;
  data?: SickLeaveRequest;
}