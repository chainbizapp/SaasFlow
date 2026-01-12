# Implementation Plan: Leave Reports

**Branch**: `006-leave-reports` | **Date**: 2026-01-13 | **Spec**: [006-leave-reports/spec.md](spec.md)
**Input**: Feature specification from `/specs/006-leave-reports/spec.md`

## Summary

Implement an Excel report generation feature for Company Admins.
Backend: New endpoint using `ClosedXML` to generate `.xlsx` file from `LeaveRequest` data.
Frontend: Dashboard UI to select month/year and trigger download.

## Technical Context

**Language/Version**: .NET 10 (C#), TypeScript (Angular)
**Primary Dependencies**: ClosedXML (NuGet), FileSaver.js (npm for frontend download)
**Storage**: PostgreSQL (EF Core)
**Testing**: xUnit, Jasmine/Karma
**Target Platform**: Web (Linux/Windows)
**Project Type**: Web Application

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Passed. No major architectural changes. Just a new feature slice.

## Project Structure

### Documentation (this feature)

```text
specs/006-leave-reports/
├── plan.md              # this file
├── research.md          # Output of Phase 0
├── data-model.md        # Output of Phase 1
├── contracts/           # Output of Phase 1
└── tasks.md             # Output of Phase 2
```

### Source Code

```text
backend/src/LeaveFlow.Api/
├── Controllers/
│   └── ReportsController.cs  (New)

backend/src/LeaveFlow.Infrastructure/
├── Reporting/
│   ├── IReportService.cs     (New)
│   └── ExcelReportService.cs (New)

frontend/src/app/features/dashboard/
├── components/
│   └── reports-widget/       (New)
│       ├── reports-widget.component.ts
│       └── reports-widget.component.html
```

**Structure Decision**: Standard vertical slice in backend (Controller + Service) and new widget component in Frontend.

## Complexity Tracking

None.
