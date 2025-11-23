# Lab Reports Module

Standalone module wrapper for the Lab Reports page. Mirrors the structure used by `sick-leave` so the feature can be lazy-loaded or imported directly.

Structure:

```
lab-reports/
├── index.ts
├── lab-reports.module.ts
├── lab-reports-routing.module.ts
├── services/
│   └── lab-reports.service.ts
├── model/
│   └── report.model.ts
└── pages/ (re-uses existing `feature/pages/lab-reports`)
```
