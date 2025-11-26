// This file contains TypeScript interfaces (like blueprints) that define the structure of our data
// Think of interfaces as contracts that tell us what properties an object should have

// Interface for the data we send when creating a sick leave request
// Updated to work with the new DoctorNamesDto API
export interface SickLeaveRequest {
  fromDate: string;     // Start date of sick leave (format: "2024-01-15")
  toDate: string;       // End date of sick leave (format: "2024-01-17")
  reason: string;       // Why the patient needs sick leave (text explanation)
  doctorName: string;   // Selected doctor's display name (since new API doesn't provide IDs)
}

// Interface for doctor information from the new DoctorNamesDto API
// The new API returns English and Arabic names separately
export interface Doctor {
  engName: string;        // Doctor's name in English from DoctorNamesDto.EngName
  arbName: string;        // Doctor's name in Arabic from DoctorNamesDto.ArbName
  displayName?: string;   // Optional: computed display name for the dropdown (we create this)
}

// Interface for the original Doctor format (kept for backward compatibility if needed)
export interface DoctorLegacy {
  id: number;             // Unique identifier for the doctor
  name: string;           // Doctor's full name
  specialityId?: number;  // Optional: what type of doctor they are (cardiologist, etc.)
}

// Interface for the response we get back after submitting a sick leave request
export interface SickLeaveResponse {
  id: number;         // Unique ID for this sick leave request
  fromDate: string;   // Start date that was saved
  toDate: string;     // End date that was saved
  reason: string;     // Reason that was saved
  doctorName: string; // Doctor name that was selected
  patientId: number;  // Which patient made the request
  status: string;     // Current status ("pending", "approved", "rejected")
  createdDate: string; // When the request was created
}

// Interface for the external webhook request payload
export interface WebhookSickLeaveRequest {
  IdNumber: string;        // Patient's national/identity number
  FirstName: string;       // Patient's first name
  LastName: string;        // Patient's last name
  WorkLocation: string;    // Patient's work location
  JobTitle: string;        // Patient's job title
  Type: string;           // "1" for PDF, "2" for Sehaty
  DOB: string;            // Date of birth in MM/dd/yyyy format
  MobileNO: string;       // Mobile number
  Lang: string;           // Language code ("ar" or "en")
  trnCodeCol: string;     // Transaction code
}

// Interface for medical document API response
export interface MedicalDocumentResponse {
  request_id: string;
  code: number;
  error_message: string;
  totalpage: number;
  data: MedicalDocumentData[];
}

// Interface for individual medical document data
export interface MedicalDocumentData {
  spName: string;
  rptId: string;
  patientMrn: string;
  trnCodeCol: string;
  regDate: string;
}

// Interface for medical document API request
export interface MedicalDocumentRequest {
  patientMrn: string;
  documentType: string; // "SICKLEAVE"
}