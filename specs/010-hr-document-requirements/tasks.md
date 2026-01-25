# Tasks: HR Document Requirements & Templates

**Feature Branch**: `010-hr-document-requirements`
**Phase**: Implementation

## Phase 1: Setup
- [x] T001 [P] Create HR Settings feature module in `frontend/src/app/features/hr/settings/` and register routes.
- [x] T002 [P] Create `DocumentRequirementService` and interfaces in `frontend/src/app/core/services/document-requirement.service.ts`.
- [x] T003 Create `DocumentStage` enum in `backend/src/LeaveFlow.Core/Enums/DocumentStage.cs` and `frontend/src/app/core/enums/document-stage.enum.ts`.

## Phase 2: Foundational (Backend Core & Infrastructure)
- [x] T004 Define `DocumentRequirement` entity in `backend/src/LeaveFlow.Core/Entities/DocumentRequirement.cs`.
- [x] T005 Update `EmployeeDocument` entity with `DocumentRequirementId` in `backend/src/LeaveFlow.Core/Entities/EmployeeDocument.cs`.
- [x] T006 Update `AppDbContext` with new DbSet and entity configurations in `backend/src/LeaveFlow.Infrastructure/Data/AppDbContext.cs`.
- [x] T007 Generate and apply EF Core migration `AddDocumentRequirements` in `backend/src/LeaveFlow.Infrastructure/Migrations`.
- [x] T008 Implement `DocumentRequirementService` backend logic (CRUD + File Handling) in `backend/src/LeaveFlow.Infrastructure/Services/DocumentRequirementService.cs`.
- [x] T009 Implement `DocumentRequirementsController` with CRUD endpoints and template download in `backend/src/LeaveFlow.Api/Controllers/DocumentRequirementsController.cs`.

## Phase 3: User Story 1 - Document Requirement Configuration
- [x] T010 [P] [US1] Create `DocumentRequirementListComponent` (List/Grid view) in `frontend/src/app/features/hr/settings/document-requirements/requirement-list/`.
- [x] T011 [P] [US1] Create `RequirementFormComponent` (Add/Edit modal) with file upload for templates in `frontend/src/app/features/hr/settings/document-requirements/requirement-form/`.
- [x] T012 [US1] Integrate `DocumentRequirementService` in frontend components to list, create, update, and delete requirements.
- [x] T013 [US1] Implement template file download handling in `RequirementListComponent`.

## Phase 4: User Story 2 - Onboarding Integration
- [x] T014 [US2] Update `EmployeeService.getDocuments` or add `getMissingRequirements` to check status in `frontend/src/app/core/services/employee.service.ts`.
- [x] T015 [US2] Modify `EmployeeFormComponent` ("Documents" step) to fetch and display `Onboarding` requirements in `frontend/src/app/features/hr/employees/employee-form/employee-form.component.ts`.
- [x] T016 [US2] Implement logic to download template from requirement in `EmployeeFormComponent`.
- [x] T017 [US2] Add client-side validation to prevent proceeding if mandatory onboarding documents are missing in `EmployeeFormComponent`.
- [x] T018 [US2] Update file upload logic to attach `DocumentRequirementId` when uploading in `EmployeeFormComponent`.

## Phase 5: User Story 3 - Offboarding Integration
- [x] T019 [P] [US3] Create `OffboardEmployeeComponent` (or update existing modal) to fetch `Offboarding` requirements in `frontend/src/app/features/hr/employees/employee-profile/employee-profile.component.ts`.
- [x] T020 [US3] Add file upload interface with requirement mapping to Offboarding modal.
- [x] T021 [US3] Enforce mandatory offboarding document uploads before allowing confirmation in `employee-profile.component.ts`.

## Final Phase: Polish & Validation
- [x] T022 Verify all downloadable templates work correctly in production build.
- [x] T023 Ensure deleting a requirement does not break existing employee documents (Soft Delete verification).
- [x] T024 Check mobile responsiveness of the upload lists.

## Dependencies

- **Setup & Foundational** must be completed before any User Story tasks.
- **US1 (Configuration)** blocked by Foundational.
- **US2 (Onboarding)** and **US3 (Offboarding)** blocked by US1 (need requirements to exist to test).
- **US2** and **US3** can be done in parallel.

## Implementation Strategy

1.  **Backend First**: Build the Config API and File storage logic (T001-T009).
2.  **Admin UI**: Build the settings page to create test data (requirements) (T010-T013).
3.  **Onboarding**: Hook into the employee creation wizard (T014-T018).
4.  **Offboarding**: Hook into the offboarding modal (T019-T021).
