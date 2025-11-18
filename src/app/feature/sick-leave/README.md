# Sick Leave Module

A standalone Angular module for managing sick leave requests in the self-service application.

## Structure

```
sick-leave/
├── index.ts                           # Public API exports
├── sick-leave.module.ts               # Module definition
├── sick-leave-routing.module.ts       # Module routing
├── components/
│   └── sick-leave/
│       ├── sick-leave.component.ts    # Main component
│       ├── sick-leave.component.html  # Component template
│       ├── sick-leave.component.css   # Component styles
│       └── sick-leave.component.spec.ts # Component tests
├── services/
│   ├── sick-leave.service.ts          # Business logic service
│   └── sick-leave.service.spec.ts     # Service tests
├── model/
│   └── sick-leave.model.ts            # Type definitions
└── pages/
    └── sick-leave/                    # Additional pages (if needed)
```

## Features

- **Standalone Module**: Can be loaded independently via lazy loading
- **Type Safety**: Comprehensive TypeScript interfaces and models
- **Service Layer**: Centralized business logic and API communication
- **Validation**: Built-in date validation and form validation
- **Internationalization**: Supports multiple languages via TranslateModule
- **Responsive**: Works with RTL and LTR layouts

## Usage

### Lazy Loading (Recommended)

The module is configured for lazy loading in the main app routing:

```typescript
{
  path: 'SickLeave', 
  loadChildren: () => import('./feature/sick-leave/sick-leave.module').then(m => m.SickLeaveModule)
}
```

### Direct Import

You can also import the module directly:

```typescript
import { SickLeaveModule } from './feature/sick-leave/sick-leave.module';

@NgModule({
  imports: [SickLeaveModule]
})
export class AppModule { }
```

## Models

### SickLeaveRequest
```typescript
interface SickLeaveRequest {
  id?: string;
  startDate: string;
  endDate: string;
  reason: string;
  doctor: string;
  pdfFile?: File | null;
  status?: SickLeaveStatus;
  submittedAt?: Date;
}
```

### SickLeaveStatus
```typescript
enum SickLeaveStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled'
}
```

## Services

### SickLeaveService

Main service providing:
- `submitSickLeaveRequest(request: SickLeaveRequest)`: Submit a new request
- `getSickLeaveHistory()`: Retrieve request history
- `validateDates(startDate: string, endDate: string)`: Validate date ranges

## Dependencies

- `@angular/common`
- `@angular/forms`
- `@ngx-translate/core`
- Custom `TranslationService`

## Development

### Running Tests
```bash
ng test --include="**/sick-leave/**/*.spec.ts"
```

### Building
The module is built as part of the main application build process.

## Future Enhancements

- Add more validation rules
- Implement actual API integration
- Add file upload validation
- Create admin approval workflow
- Add notification system