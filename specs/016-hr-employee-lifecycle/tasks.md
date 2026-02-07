# Tasks: HR Employee Lifecycle

**Feature**: HR Employee Master & Lifecycle Management  
**Branch**: `016-hr-employee-lifecycle`  
**Spec**: [spec.md](./spec.md)

## Implementation Strategy
- **Phase 1-2**: foundational database schema and core services (Audit, Custom Fields).
- **Phase 3-5**: Core Employee Master Data and Lifecycle Management (The MVP).
- **Phase 6+**: Extended modules (Assets, Documents, Checklists).
- **Frontend**: delivering UI components incrementally with each backend phase.

## Dependencies
- US1 (Master Data) depends on Foundational (Schema, Audit).
- US2 (Lifecycle) depends on US1.
- US3 (History) works in parallel with US1/US2 (Audit service integration).
- U12 (Multi-tenant) is cross-cutting, enforced in Phase 2.

## Parallel Execution
- Backend and Frontend tasks within a phase can often be executed in parallel once the API contract is defined.

---

### Phase 1: Setup

- [x] T001 Create `specs/016-hr-employee-lifecycle/tasks.md` (Self)
- [x] T002 Update `SaasFlow.Core/Entities/HREntities.cs` with new Enums (`EmployeeStatus`, `DocumentLifecycleStatus`, etc.)
- [x] T003 Update `SaasFlow.Core/Entities/HREntities.cs` to specific `AssetStatus` and `CustomFieldType` enums.

### Phase 2: Foundational (Blocking)

**Goal**: Establish database schema and core services required by all user stories.

- [x] T004 Create `AuditLog` entity in `SaasFlow.Core/Entities/AuditEntities.cs`
- [x] T005 Create `CustomFieldDefinition` and `EmployeeCustomValue` entities in `SaasFlow.Core/Entities/HREntities.cs`
- [x] T006 Extend `Employee` entity in `SaasFlow.Core/Entities/HREntities.cs` with new fields (Identity, Address, Status info)
- [x] T007 Create `AssetAssignment` entity in `SaasFlow.Core/Entities/AssetEntities.cs`
- [x] T008 Create `OnboardingChecklist` and `ChecklistItem` entities in `SaasFlow.Core/Entities/HREntities.cs`
- [x] T009 Register new `DbSet` properties in `SaasFlow.Infrastructure/Data/AppDbContext.cs`
- [x] T010 Create and run EF Core Migration `EnhanceHRLifecycle`
- [x] T011 Implement `AuditService` in `SaasFlow.Infrastructure/Services/AuditService.cs` ensuring `CompanyId` filtering
- [x] T012 Register `AuditService` in `SaasFlow.Api/Program.cs`

### Phase 3: User Story 1 - Employee Master Data (Priority P1)

**Goal**: Create, view, and maintain comprehensive employee records (Identity, Contact, Employment).

- [x] T013 [US1] Update `EmployeeDto`, `CreateEmployeeRequest`, `UpdateEmployeeRequest` in `SaasFlow.Core/DTOs/EmployeeDtos.cs` with new fields
- [x] T014 [US1] Update `EmployeeService.CreateAsync` in `SaasFlow.Infrastructure/Services/EmployeeService.cs` to handle new identity/contact fields
- [x] T015 [US1] Update `EmployeeService.UpdateAsync` in `SaasFlow.Infrastructure/Services/EmployeeService.cs` to handle new fields and call `AuditService`
- [x] T016 [US1] Update `EmployeeService.GetByIdAsync` to include Custom Values
- [x] T017 [US1] Update `EmployeesController` in `SaasFlow.Api/Controllers/EmployeesController.cs` to expose new fields
- [x] T018 [US1] Update `employee.model.ts` in frontend with interface changes
- [x] T019 [US1] Update `EmployeeProfileComponent` html/ts to display and edit new Identity/Contact fields (Tabs: Personal, Contact)
- [x] T020 [US1] Implement `CustomFields` management UI in Settings (Admin only)
- [x] T021 [US1] Render `CustomFields` in Employee Profile

### Phase 4: User Story 2 - Lifecycle State Transitions (Priority P1)

**Goal**: Manage transitions (Onboard -> Probation -> Active -> Offboard).

- [x] T022 [US2] Create `TransitionStatusRequest` DTO in `SaasFlow.Core/DTOs/EmployeeDtos.cs`
- [x] T023 [US2] Implement `TransitionStatusAsync` in `SaasFlow.Infrastructure/Services/EmployeeService.cs` (Validation rules + Status update)
- [x] T024 [US2] Add `POST /transition` endpoint to `EmployeesController.cs`
- [x] T025 [US2] Create `transition-modal.component.ts` in frontend for status changes
- [x] T026 [US2] Add "Change Status" button to `EmployeeProfileComponent` header actions

### Phase 5: User Story 3 & 13 - History & Audit (Priority P1)

**Goal**: View historical changes and proper audit logs.

- [x] T027 [P] [US13] Implement `AuditController` in `SaasFlow.Api/Controllers/AuditController.cs` (Read-only access)
- [x] T028 [US3] Implement `GetEmploymentHistory` logic to include AuditLog entries relevant to the employee
- [x] T029 [US3] Create `AuditLogComponent` in frontend to display timeline of changes
- [x] T030 [US3] Embed `AuditLogComponent` in "History" tab of `EmployeeProfile`

### Phase 6: User Story 12 - Multi-Tenant Isolation (Priority P1)

**Goal**: Verify strict isolation.

- [x] T031 [US12] Add Unit Test `EmployeeServiceTests.cs` verifying `GetAllAsync` respects `CompanyId`
- [x] T032 [US12] Add Unit Test `AuditServiceTests.cs` verifying Logs are isolated by tenant
- [x] T033 [US12] Add Global Query Filter verification test in `AppDbContextTests.cs`

### Phase 7: User Story 4 - Org Structure (Priority P2)

**Goal**: Managing Reporting Lines and Org Placement.

- [x] T034 [US4] Update `EmployeeService` to handle `ManagerId` circular reference checks
- [x] T035 [US4] Implement `GetOrgChartAsync` in `DepartmentService` (or EmployeeService)
- [x] T036 [US4] Update `EmployeeProfile` "Organization" tab to show Manager/Direct Reports

### Phase 8: User Story 5 - Document Management (Priority P2)

**Goal**: Document lifecycle (Active/Expired/Superseded).

- [x] T037 [US5] Update `EmployeeDocument` entity logic in `EmployeeService` to support Lifecycle Status
- [x] T038 [US5] Implement `CheckDocumentExpiry` background job (or just a query method for now)
- [x] T039 [US5] Update `EmployeeDocumentsComponent` frontend to filter by Active/Archived

### Phase 9: User Story 6 - Assets (Priority P2)

**Goal**: Asset assignment and return.

- [x] T040 [US6] Create `AssetService` in `SaasFlow.Infrastructure/Services/AssetService.cs` (Assign, Return, List)
- [x] T041 [US6] Create `AssetsController` in `SaasFlow.Api/Controllers/AssetsController.cs`
- [x] T042 [US6] Create `AssetListComponent` in frontend (`app/features/hr/assets`)
- [x] T043 [US6] Add "Assets" tab to `EmployeeProfile`

### Phase 10: User Story 8 - Checklists (Priority P2)

**Goal**: Onboarding/Offboarding workflows.

- [x] T044 [US8] Create `ChecklistService` in `SaasFlow.Infrastructure/Services/ChecklistService.cs` (Generate from template, Update Item)
- [x] T045 [US8] Create `ChecklistController` in `SaasFlow.Api/Controllers/ChecklistController.cs`
- [x] T046 [US8] Implement "Start Onboarding" logic (Generates checklist on creation)
- [x] T047 [US8] Create `ChecklistComponent` in frontend to render items and progress
- [x] T048 [US8] Integrate `ChecklistComponent` into Employee Profile (visible only when Onboarding/Offboarding)

### Final Phase: Polish

- [x] T049 Review all specialized Enums and specific Thai validation rules (Citizen ID regex)
- [x] T050 Ensure all frontend forms have proper validation messages
- [x] T051 Verify all new API endpoints are secured with correct Policy/Roles
