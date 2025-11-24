/**
 * SICK LEAVE MODULE SUMMARY
 * ========================
 * 
 * This is a complete Angular feature module for handling sick leave requests.
 * Perfect for beginners to understand how Angular applications are structured!
 * 
 * WHAT WE BUILT:
 * 
 * 1. MODELS (sick-leave.model.ts)
 *    - Interfaces that define the shape of our data
 *    - Like blueprints that tell us what properties objects should have
 * 
 * 2. SERVICE (sick-leave.service.ts)
 *    - Handles all communication with the API server
 *    - Gets the list of doctors from: https://localhost:44397/api/Doctors/GetAll?appId=1&branchId=0
 *    - Submits sick leave requests to the server
 *    - Includes error handling for when things go wrong
 * 
 * 3. COMPONENT (sick-leave.component.ts/.html/.css)
 *    - The main page with the form
 *    - Uses REACTIVE FORMS (recommended Angular approach)
 *    - Has 4 inputs as requested:
 *      • From Date (date picker)
 *      • To Date (date picker)  
 *      • Reason (text area)
 *      • Doctor Name (dropdown from API)
 * 
 * 4. MODULE & ROUTING
 *    - Configures how this feature connects to the main app
 *    - Sets up lazy loading (loads only when needed for better performance)
 * 
 * 5. FORM VALIDATION
 *    - All fields are required
 *    - To Date must be after From Date
 *    - Reason must be 10-500 characters
 *    - Real-time error messages help users fix issues
 * 
 * HOW TO ACCESS:
 * - Navigate to: /SickLeave in your application
 * - The form will automatically load doctors from the API
 * - Fill out all fields and click "Submit Request"
 * 
 * KEY ANGULAR CONCEPTS DEMONSTRATED:
 * - Reactive Forms with FormBuilder
 * - HTTP Client for API calls
 * - Component lifecycle (ngOnInit, ngOnDestroy)
 * - RxJS Observables for handling async operations
 * - Form validation (built-in and custom validators)
 * - Error handling and user feedback
 * - Module organization and lazy loading
 * - Data binding and event handling
 * 
 * BEGINNER-FRIENDLY FEATURES:
 * - Extensive comments explaining every line of code
 * - Clear separation of concerns (model, service, component)
 * - Proper TypeScript typing for better development experience
 * - Responsive design that works on mobile and desktop
 * - Loading states and user feedback
 * 
 * This module serves as an excellent learning example for Angular development!
 */