export const environment = {
  production: true,
  
  // API Base URLs - Update these for production
  AUTH_API_URL: 'https://your-production-auth-api.com/api/AuthorizationForWeb/LoginWeb',
  SICK_LEAVE_API_URL: 'https://saautomation.rsys.life/webhook/sickleaverequest',
  PHARMACY_API_URL: 'https://patientgateapi.rsys.life:551/api/Orders/PharmacyOrder',
  
  // API Authentication - In production, inject secrets from secure source
  PHARMACY_API_AUTH: ''
};
