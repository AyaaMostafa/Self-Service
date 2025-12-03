export const environment = {
  production: false,
  isProduction: false,

  // API Base URLs
  AUTH_API_URL: 'http://appointment.rsys.life:85/api/AuthorizationForWeb',
  REPORTS_API_URL: 'https://patientgateapi.rsys.life:551/api/Transactions/GetSpecificTrans',
  SICK_LEAVE_API_URL: 'https://saautomation.rsys.life/webhook/sickleaverequest',
  PHARMACY_API_URL: 'https://patientgateapi.rsys.life:551/api/Orders/PharmacyOrder',
  DOCTOR_SPECIALITY_API: 'http://appointment.rsys.life:85/api/DoctorSpeciality',
  TRANSACTIONS_API_URL: 'https://patientgateapi.rsys.life:551/api/Transactions/GetAllTrans',
  WHATSAPP_WEBHOOK: 'https://automation.rsys.life/webhook/report',

  // API Authentication
  API_AUTH: 'Basic QUhDU2VjcmV0S2V5OlpHRjBZVzlqWldGdVFESXdNakk9',
  REPORTS_API_AUTH: 'Basic ' + btoa('AHCSecretKey:ZGF0YW9jZWFuQDIwMjI=')
};
