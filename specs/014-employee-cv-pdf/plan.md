# Implementation Plan: Employee CV & PDF Generation

**Branch**: `014-employee-cv-pdf` | **Date**: 2026-01-30 | **Spec**: [specs/014-employee-cv-pdf/spec.md](spec.md)
**Input**: Feature specification from `specs/014-employee-cv-pdf/spec.md`

## Summary

Implement a feature to allow Employees and HR Admins to manage professional CV profiles (Summary, Skills, Experience, Education) and generate a standardized PDF resume using QuestPDF.

## Technical Context

**Language/Version**: C# (.NET 10), TypeScript (Angular 18+)
**Primary Dependencies**: QuestPDF (Backend), Angular Standard Forms (Frontend)
**Storage**: PostgreSQL (Entity Framework Core)
**Testing**: xUnit (Backend), Jasmine/Karma (Frontend)
**Target Platform**: Linux/Containerized (Backend), Modern Browsers (Frontend)
**Project Type**: Web Application
**Performance Goals**: PDF Generation < 3s
**Constraints**: Clean Architecture compliance.
**Scale/Scope**: ~100s of employees.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **User-Centric**: Visual layout matches provided robust design; responsive web preview.
- [x] **Modern Tech Stack**: Uses .NET 10, Angular, Postgres, QuestPDF.
- [x] **Clean Architecture**: Domain entities isolated; PDF logic in Infrastructure.
- [x] **Automation**: CI/CD ready; Linting compliant.
- [x] **Security**: Role-Based Access Control enforced at API level.

## Project Structure

### Documentation (this feature)

```text
specs/014-employee-cv-pdf/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── contracts/           # Phase 1 output (OpenAPI)
└── tasks.md             # Phase 2 output
```

### Source Code

```text
backend/
├── src/
│   ├── SaasFlow.Core/
│   │   ├── Entities/HR/ (EmployeeCV, etc.)
│   │   └── Interfaces/HR/ (ICVService)
│   ├── SaasFlow.Infrastructure/
│   │   ├── Data/ (DbContext updates)
│   │   └── Services/HR/ (CVService, PdfGenerationService)
│   └── SaasFlow.Api/
│       ├── Controllers/HR/ (CVController)
│       └── Dtos/HR/
└── tests/

frontend/
├── src/
│   └── app/
│       └── features/
│           └── hr/
│               └── cv/ (New Module)
│                   ├── components/
│                   │   ├── cv-editor/
│                   │   └── cv-preview/
│                   └── services/
```

**Structure Decision**: Standard "Web Application" structure following Clean Architecture (Core/Infrastructure/Api/Frontend).

## Technical Plan

### Phase 1: Domain & Persistence
1.  **Entities**: Create `EmployeeCV`, `CVExperience`, `CVSkill`, `CVEducation`, `CVLanguage` in `SaasFlow.Core`.
2.  **DbContext**: Register sets and configure relationships in `AppDbContext`.
3.  **Migrations**: Generate and apply `AddEmployeeCV` migration.

### Phase 2: Core Logic & API
1.  **DTOs**: Create `EmployeeCVDto` and sub-dtos.
2.  **Service Interface**: Define `ICVService` (Get, Update, GeneratePdf).
3.  **Service Implementation**: Implement `CVService` in Infrastructure (CRUD logic).
4.  **Controller**: Create `CVController` with Get/Put endpoints using `ICVService`.

### Phase 3: PDF Generation
1.  **QuestPDF**: Install QuestPDF in Infrastructure.
2.  **Notification Service**: Build `CvPdfDocument` class implementing `IDocument`.
3.  **Integration**: Wire up `GeneratePdf` in `CVService` to return binary/stream.
4.  **Endpoint**: Add `GET /pdf` endpoint.

### Phase 4: Frontend Implementation
1.  **Service**: `CvService` (Frontend) to consume API.
2.  **Module**: Create `CvModule` in `features/hr/`.
3.  **Editor**: Build `CvEditorComponent` (Reactive Forms for potentially complex nested arrays).
4.  **Preview**: Build `CvPreviewComponent` (Read-only view) with "Download PDF" button.
5.  **Route**: specific routes in HR routing (e.g., `employees/:id/cv`).

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: [e.g., Python 3.11, Swift 5.9, Rust 1.75 or NEEDS CLARIFICATION]  
**Primary Dependencies**: [e.g., FastAPI, UIKit, LLVM or NEEDS CLARIFICATION]  
**Storage**: [if applicable, e.g., PostgreSQL, CoreData, files or N/A]  
**Testing**: [e.g., pytest, XCTest, cargo test or NEEDS CLARIFICATION]  
**Target Platform**: [e.g., Linux server, iOS 15+, WASM or NEEDS CLARIFICATION]
**Project Type**: [single/web/mobile - determines source structure]  
**Performance Goals**: [domain-specific, e.g., 1000 req/s, 10k lines/sec, 60 fps or NEEDS CLARIFICATION]  
**Constraints**: [domain-specific, e.g., <200ms p95, <100MB memory, offline-capable or NEEDS CLARIFICATION]  
**Scale/Scope**: [domain-specific, e.g., 10k users, 1M LOC, 50 screens or NEEDS CLARIFICATION]

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

[Gates determined based on constitution file]

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
# [REMOVE IF UNUSED] Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# [REMOVE IF UNUSED] Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# [REMOVE IF UNUSED] Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure: feature modules, UI flows, platform tests]
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation                  | Why Needed         | Simpler Alternative Rejected Because |
| -------------------------- | ------------------ | ------------------------------------ |
| [e.g., 4th project]        | [current need]     | [why 3 projects insufficient]        |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient]  |
