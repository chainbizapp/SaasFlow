---
description: "Task list for Employee CV & PDF Generation"
---

# Tasks: Employee CV & PDF Generation

**Input**: Design documents from `/specs/014-employee-cv-pdf/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Feature**: `014-employee-cv-pdf`
**Branch**: `014-employee-cv-pdf`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create documentation structure in specs/014-employee-cv-pdf/
- [x] T002 Update AppDbContext in backend/src/SaasFlow.Infrastructure/Data/AppDbContext.cs to include new DbSets
- [x] T003 Create CV related entities in backend/src/SaasFlow.Core/Entities/CVEntities.cs

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Create `EmployeeCV` entity in backend/src/SaasFlow.Core/Entities/CVEntities.cs
- [x] T005 Create `CVExperience` entity in backend/src/SaasFlow.Core/Entities/CVEntities.cs
- [x] T006 Create `CVSkill` entity in backend/src/SaasFlow.Core/Entities/CVEntities.cs
- [x] T007 Create `CVEducation` entity in backend/src/SaasFlow.Core/Entities/CVEntities.cs
- [x] T008 Create `CVLanguage` entity in backend/src/SaasFlow.Core/Entities/CVEntities.cs
- [x] T009 Register all new entities and configure 1:1 and 1:Many relationships in backend/src/SaasFlow.Infrastructure/Data/AppDbContext.cs
- [x] T010 Create and apply EF Core Migration `AddEmployeeCV` using dotnet ef tools
- [x] T011 Create `EmployeeCVDto` and related sub-DTOs in backend/src/SaasFlow.Api/Dtos/HR/EmployeeCVDto.cs

**Checkpoint**: Foundation ready - Database schema established. ✓

---

## Phase 3: User Story 1 - Manage Employee CV Profile (Priority: P1) 🎯 MVP

**Goal**: Allow Employees and HR Admins to view and edit CV details via the web interface.

**Independent Test**: API endpoints functionality via Swagger or Frontend.

### Implementation for User Story 1

- [x] T012 [US1] Create `ICVService` interface in backend/src/SaasFlow.Core/Interfaces/ICVService.cs
- [x] T013 [US1] Implement `CVService` in backend/src/SaasFlow.Infrastructure/Services/CVService.cs with CRUD logic (Get, Update)
- [x] T014 [US1] Create `CVController` in backend/src/SaasFlow.Api/Controllers/CVController.cs with Get and Update endpoints
- [x] T015 [US1] Implement Role-Based Access Control in `CVController` (Employee edits own, HR edits all)
- [x] T016 [US1] Create Angular CV module in frontend/src/app/features/hr/cv/ (standalone component)
- [x] T017 [US1] Create `CvService` in frontend/src/app/core/services/cv.service.ts
- [x] T018 [US1] Create `CvEditorComponent` in frontend/src/app/features/hr/cv/cv-editor.component.ts
- [x] T019 [US1] Implement `CvEditorComponent` HTML template with sections for Summary, Skills, Experience, Education, Languages
- [x] T020 [US1] Register `cv` route in HR routing module at frontend/src/app/features/hr/hr.routes.ts

**Checkpoint**: User Story 1 functional. Data can be saved and retrieved. ✓

---

## Phase 4: User Story 2 - Generate and Download CV PDF (Priority: P1)

**Goal**: Generate a professional PDF resume matching the design using QuestPDF.

**Independent Test**: "Download PDF" button works and produces valid PDF file.

### Implementation for User Story 2

- [x] T021 [US2] Install QuestPDF NuGet package in `SaasFlow.Infrastructure`
- [x] T022 [US2] Create `CvPdfDocument` class implementing `IDocument` in backend/src/SaasFlow.Infrastructure/Documents/CvPdfDocument.cs (Define layout)
- [x] T023 [US2] Implement PDF generation method in `CVService` (or `PdfGenerationService`) utilizing `CvPdfDocument`
- [x] T024 [US2] Update `CVController` to add `GET /pdf` endpoint returning FileResult
- [x] T025 [US2] Add \"Export to PDF\" button in `CvEditorComponent` or `CvPreviewComponent` in frontend
- [x] T026 [US2] Implement file download handling in frontend `CvService`

**Checkpoint**: PDF generation functional.

---

## Phase 5: User Story 3 - View CV Web Preview (Priority: P2)

**Goal**: Visual preview of CV before exporting.

**Independent Test**: Web page displays CV data in read-only mode matching PDF structure.

### Implementation for User Story 3

- [x] T027 [US3] Create `CvPreviewComponent` in frontend/src/app/features/hr/cv/components/cv-preview/cv-preview.component.ts
- [x] T028 [US3] Implement `CvPreviewComponent` template matching the visual design (CSS/HTML)
- [x] T029 [US3] Add navigation/toggle between Edit and Preview modes in the CV interface

**Checkpoint**: Web Preview functional.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T030 Ensure access control rules cover PDF download endpoint
- [x] T031 Validate PDF layout with long text content (Edge Case)
- [x] T032 Verify empty sections are hidden in PDF (Requirement)
- [x] T033 Code cleanup and standard formatting

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies
- **Foundational (Phase 2)**: Depends on Setup. BLOCKS all stories.
- **User Story 1 (P1)**: Depends on Foundational.
- **User Story 2 (P1)**: Depends on Foundational + US1 (data needed to generate PDF).
- **User Story 3 (P2)**: Depends on US1 (data needed to preview).

---

## Implementation Strategy

### MVP First (User Story 1 & 2)

1. Setup & Foundation
2. US1: Data Entry & Storage
3. US2: PDF Output (Business Goal)
4. US3: Web Preview (Enhancement)
