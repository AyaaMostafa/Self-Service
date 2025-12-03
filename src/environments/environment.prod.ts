export const environment = {
  production: true,
  isProduction: true,

  // API Base URLs - Update these for production
  AUTH_API_URL: 'https://appointment.rsys.life:85/api/AuthorizationForWeb',
  REPORTS_API_URL: 'https://patientgateapi.rsys.life:551/api/Transactions/GetSpecificTrans',
  WHATSAPP_WEBHOOK: 'https://automation.rsys.life/webhook/report',
  SICK_LEAVE_API_URL: 'https://saautomation.rsys.life/webhook/sickleaverequest',
  PHARMACY_API_URL: 'https://patientgateapi.rsys.life:551/api/Orders/PharmacyOrder',
  TRANSACTIONS_API_URL: 'https://patientgateapi.rsys.life:551/api/Transactions/GetAllTrans',
  REPORTS_API_AUTH: 'Basic QUhDU2VjcmV0S2V5OlpHRjBZVzlqWldGdVFESXdNakk9',
  DOCTOR_SPECIALITY_API: 'http://appointment.rsys.life:85/api/DoctorSpeciality/GetAll',


  // API Authentication - In production, inject secrets from secure source
  PHARMACY_API_AUTH: 'Basic QUhDU2VjcmV0S2V5OlpHRjBZVzlqWldGdVFESXdNakk9'
  ,TRANSACTIONS_API_AUTH: 'Basic QUhDU2VjcmV0S2V5OlpHRjBZVzlqWldGdVFESXdNakk9'
};
