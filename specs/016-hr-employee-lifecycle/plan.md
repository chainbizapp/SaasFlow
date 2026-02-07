# Implementation Plan: HR Employee Master & Lifecycle Management

**Branch**: `016-hr-employee-lifecycle` | **Date**: 2026-02-02 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/016-hr-employee-lifecycle/spec.md`

## Summary

Enhance the HR system to support comprehensive Employee Master Data (13 domains) and full Lifecycle Management (Onboard -> Active -> Offboard). This involves extending the `Employee` entity, introducing `AuditLog` for governance, implementing `Asset` tracking, and enforcing multi-tenant isolation with "Fixed System Roles" and "Direct Edit" workflows.

## Technical Context

**Language/Version**: .NET 10 (Backend), Angular 18+ (Frontend)
**Primary Dependencies**: Entity Framework Core, Npgsql, Serilog, Angular CDK (DragDrop for Boards/Checklists)
**Storage**: PostgreSQL (Data), Local Filesystem (Evidence/Documents)
**Testing**: xUnit (Backend), Jasmine/Karma (Frontend)
**Target Platform**: Web Application (SaaS)
**Project Type**: Web Application
**Performance Goals**: <500ms API response for master data operations, <2s for complex historical queries
**Constraints**: Strict multi-tenant isolation (`CompanyId` filter), Audit immutability
**Scale/Scope**: 13 Data Domains, ~15 new/updated entities, High Compliance Requirements

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **User-Centric Design**: Planned. UI will use existing design system with "Wow" factors (cards, timelines).
- **Modern Technology Stack**: Compliant. Using .NET 10 and Angular 18+.
- **Clean Architecture**: Compliant. Entities in Core, EF Config in Infrastructure, DTOs in API.
- **Automation & Quality**: Compliant. CI checks will run updates.
- **Security & Privacy**: Compliant. Implementing Role-Based Access and Audit Trails as core requirements.

## Project Structure

### Documentation (this feature)

```text
specs/016-hr-employee-lifecycle/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code

```text
backend/
├── src/
│   ├── SaasFlow.Core/
│   │   ├── Entities/
│   │   │   ├── HREntities.cs (update)
│   │   │   ├── AssetEntities.cs (new)
│   │   │   └── AuditEntities.cs (new)
│   │   └── Interfaces/
│   ├── SaasFlow.Infrastructure/
│   │   ├── Services/
│   │   │   ├── EmployeeService.cs (update)
│   │   │   └── AuditService.cs (new)
│   └── SaasFlow.Api/
│       ├── Controllers/
│       │   ├── EmployeesController.cs (update)
│       │   └── AuditController.cs (new)

frontend/
├── src/app/features/hr/
│   ├── employees/
│   │   ├── employee-profile/ (update)
│   │   └── employee-lifecycle/ (new)
│   └── assets/ (new)
```

**Structure Decision**: Standard Clean Architecture + Angular Module structure.

## Complexity Tracking

| Violation                     | Why Needed                | Simpler Alternative Rejected Because                                                     |
| ----------------------------- | ------------------------- | ---------------------------------------------------------------------------------------- |
| Custom Field Definition Table | SaaS requirement (FR-041) | JSONB column alone insufficient for strict schema/reporting requirements of "Rich Types" |
