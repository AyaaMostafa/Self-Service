```markdown
# Prescriptions / Pharmacy Orders Module

A standalone Angular feature for fetching pharmacy orders (prescriptions) from the external PatientGate API.

## Structure

```
prescriptions/
├── index.ts
├── prescriptions.module.ts
├── prescriptions-routing.module.ts
├── pages/
│   └── prescriptions/
│       ├── prescriptions.component.ts
│       ├── prescriptions.component.html
│       └── prescriptions.component.css
├── services/
│   ├── prescriptions.service.ts
│   └── prescriptions.service.spec.ts
└── model/
    └── prescriptions.model.ts
```

## Purpose & Flow

- The UI page (`PrescriptionsComponent`) collects search criteria (patientId, fromDate, toDate).
- The page calls `PrescriptionsService.fetchPrescriptions()` which prepares the request and POSTs to the external API.
- The service reads API URL and auth token from `src/environments/environment.ts`.
- The response (code, data[]) is mapped to `PrescriptionsResponse` and returned to the component for rendering.

## API details

- Endpoint (POST):
  `https://patientgateapi.rsys.life:551/api/Orders/PharmacyOrder`
- Required headers:
  - `Connection-Type: mobile`
  - `Content-Type: application/json`
  - `Authorization: Basic <BASE64_TOKEN>`

- Example request body:

```json
{
  "patientId": "47482",
  "respCenterType": "P",
  "fromDate": "2025-01-01",
  "toDate": "2025-06-01"
}
```

- Example response (trimmed):

```json
{
  "request_id": "99043a2f-...",
  "code": 200,
  "error_message": "",
  "totalpage": 0,
  "data": [
    {
      "requestNum": 1245459,
      "transDate": "2025-03-23T00:00:00",
      "patientName": "...",
      "doctorEngName": "...",
      "doctorArbName": "...",
      "report_spName": "SP_TransPrint",
      "rptId": "frm_Requsition"
    }
  ]
}
```

## Models (summary)

- `PrescriptionsRequest`:
  - `patientId: string`
  - `respCenterType: string` (e.g. 'P')
  - `fromDate: string` (YYYY-MM-DD)
  - `toDate: string` (YYYY-MM-DD)

- `PrescriptionItem` (one element in `data`):
  - `requestNum: number`
  - `transDate: string` (ISO date)
  - `patientName: string`
  - `doctorEngName?: string`
  - `doctorArbName?: string`
  - `report_spName?: string`
  - `rptId?: string`

- `PrescriptionsResponse` mirrors the API top-level response.

## Service: `PrescriptionsService`

- Public method: `fetchPrescriptions(request: PrescriptionsRequest): Observable<PrescriptionsResponse | null>`
- Behavior:
  - Reads `API_URL` and `AUTH` from `environment`.
  - Sets required headers and sends POST JSON body.
  - On success returns the response object; on error returns `null` and logs to console.

## Environment / Auth

- Dev environment file: `src/environments/environment.ts` contains:
  - `PHARMACY_API_URL` and `PHARMACY_API_AUTH`.
- Production file: `src/environments/environment.prod.ts` — `PHARMACY_API_AUTH` intentionally left empty.

Security note: do not commit production secrets. Prefer injecting secrets at runtime (CI/CD) or proxying requests via your backend so the token is never exposed to the client.

## Component Behavior

- `PrescriptionsComponent` is a standalone component with a small form:
  - Fields: `patientId`, `fromDate`, `toDate`.
  - On submit: validates the form, calls the service, displays loading state, and renders results in a table.

UX considerations:
- Validate `fromDate <= toDate` before calling the API.
- Disable the Search button while request is in progress to prevent duplicate requests.

## Tests

- `prescriptions.service.spec.ts` uses `HttpClientTestingModule` and `HttpTestingController`.
- Tests verify:
  - Service creation
  - POST is sent to `environment.PHARMACY_API_URL`
  - Required headers include `Authorization` and `Connection-Type`

Run tests (project-level):

```powershell
npm test
```

Or run a focused test pattern (depends on your test runner setup):

```powershell
ng test --include="**/prescriptions/**/*.spec.ts"
```

## Manual verification (quick)

1. Verify API with curl (example):

```bash
curl --location 'https://patientgateapi.rsys.life:551/api/Orders/PharmacyOrder' \
  --header 'Connection-Type: mobile' \
  --header 'Content-Type: application/json' \
  --header 'Authorization: Basic QUhDU2VjcmV0S2V5OlpHRjBZVzlqWldGdVFESXdNakk9' \
  --data '{"patientId":"47482","respCenterType":"P","fromDate":"2025-01-01","toDate":"2025-06-01"}'
```

2. In the app: navigate to `/Prescriptions`, fill `patientId` and dates, press Search, confirm rows appear.
3. Test error handling: provide an invalid token or simulate network error to see the UI error state.

## CORS

- If the browser blocks the request due to CORS, use either:
  - A dev proxy (Angular `proxy.conf.json`) to forward calls during development, or
  - A backend proxy/endpoint that calls the PatientGate API and returns results to the client.

## Future improvements

- Add pagination support if API returns multiple pages (use `totalpage`).
- Add export/download action for `rptId`/report if backend exposes a report endpoint.
- Improve error messages and inline validation.
- Move auth token to a secure runtime config or backend proxy.

```
