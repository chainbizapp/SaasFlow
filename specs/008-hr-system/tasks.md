# Tasks: HR System - Core Employee & Attendance Management

**Input**: Design documents from `/specs/008-hr-system/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: Not explicitly requested - test tasks are minimal (integration tests only where critical)

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1-US10)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/LeaveFlow.Api/`, `backend/src/LeaveFlow.Core/`, `backend/src/LeaveFlow.Infrastructure/`
- **Frontend**: `frontend/src/app/`

---

## Phase 1: Setup (Shared Infrastructure) ✅ COMPLETE

**Purpose**: Project initialization and HR module structure

- [x] T001 Create HR entities file in `backend/src/LeaveFlow.Core/Entities/HREntities.cs` with all 9 new entities (Department, Employee, EmergencyContact, EmployeeDocument, EmploymentHistory, WorkSchedule, Attendance, OvertimeRequest, WFHRequest)
- [x] T002 [P] Add EmployeeId to User entity and HR settings to Company entity in `backend/src/LeaveFlow.Core/Entities/DomainEntities.cs`
- [x] T003 [P] Create HR service interfaces in `backend/src/LeaveFlow.Core/Interfaces/IHRServices.cs` (IEmployeeService, IDepartmentService, IAttendanceService, IWorkScheduleService, IHRRequestService)
- [x] T004 Add DbSets for all HR entities in `backend/src/LeaveFlow.Infrastructure/Data/AppDbContext.cs`
- [x] T005 Configure entity relationships and indexes in AppDbContext OnModelCreating
- [x] T006 Generate database migration for HR entities: `dotnet ef migrations add AddHREntities`
- [x] T007 Apply database migration: `dotnet ef database update`
- [x] T008 [P] Create HR feature module in `frontend/src/app/features/hr/hr.routes.ts` with routing
- [x] T009 [P] Create HR services in frontend: `frontend/src/app/core/services/employee.service.ts`, `department.service.ts`, `attendance.service.ts`, `schedule.service.ts`, `hr-request.service.ts`
- [x] T010 [P] Create HR Admin guard in `frontend/src/app/core/guards/hr-admin.guard.ts`
- [x] T011 Add HR routes to `frontend/src/app/app.routes.ts` with lazy loading

---

## Phase 2: Foundational (Blocking Prerequisites) ✅ COMPLETE

**Purpose**: Core infrastructure that MUST be complete before ANY user story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T012 Add "HRAdmin" role to authorization in `backend/src/LeaveFlow.Api/Program.cs` and create HRAdmin policy
- [x] T013 Implement DepartmentService in `backend/src/LeaveFlow.Infrastructure/Services/DepartmentService.cs` (CRUD, hierarchy path management)
- [x] T014 Implement DepartmentsController in `backend/src/LeaveFlow.Api/Controllers/DepartmentsController.cs` with [Authorize(Policy = "HRAdmin")]
- [x] T015 Implement WorkScheduleService in `backend/src/LeaveFlow.Infrastructure/Services/WorkScheduleService.cs` (CRUD, default schedule creation)
- [x] T016 Implement WorkSchedulesController in `backend/src/LeaveFlow.Api/Controllers/WorkSchedulesController.cs`
- [x] T017 [P] Create department management components in frontend: `frontend/src/app/features/hr/departments/department-list/` and `department-form/`
- [x] T018 [P] Create schedule management components in frontend: `frontend/src/app/features/hr/schedules/schedule-list/` and `schedule-form/`
- [x] T019 Seed default work schedule (9-6 Mon-Fri) for existing companies via migration or startup

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Employee Onboarding (Priority: P1) 🎯 MVP ✅ COMPLETE

**Goal**: HR Admin can create new employee records with personal info, employment details, and documents

**Independent Test**: Create a new employee with all mandatory fields, upload documents, verify employee appears in list

### Implementation for User Story 1

- [x] T020 [US1] Implement EmployeeService.CreateAsync in `backend/src/LeaveFlow.Infrastructure/Services/EmployeeService.cs` with auto User creation and employee code generation
- [x] T021 [US1] Implement EmployeeService.GetNextEmployeeCode in `backend/src/LeaveFlow.Infrastructure/Services/EmployeeService.cs`
- [x] T022 [US1] Implement EmployeeService.UploadDocument in `backend/src/LeaveFlow.Infrastructure/Services/EmployeeService.cs` with file validation
- [x] T023 [US1] Implement EmployeesController POST /employees in `backend/src/LeaveFlow.Api/Controllers/EmployeesController.cs`
- [x] T024 [US1] Implement EmployeesController GET /employees/next-code endpoint
- [x] T025 [US1] Implement EmployeesController POST /employees/{id}/documents endpoint with multipart file upload
- [x] T026 [P] [US1] Create employee-form component in `frontend/src/app/features/hr/employees/employee-form/` with stepper for Personal Info → Employment → Documents
- [x] T027 [P] [US1] Create document upload component within employee-form with drag-drop and file type validation
- [x] T028 [US1] Create employee-list component in `frontend/src/app/features/hr/employees/employee-list/` with basic table view
- [x] T029 [US1] Implement EmploymentHistory creation on new employee (ChangeType: Hired) in EmployeeService

**Checkpoint**: User Story 1 complete - new employees can be onboarded with documents

---

## Phase 4: User Story 2 - Employee Profile Management (Priority: P1) ✅ COMPLETE

**Goal**: HR Admin can view and update employee profiles including emergency contacts

**Independent Test**: Search for employee, view profile, update fields, add emergency contact, verify changes saved

### Implementation for User Story 2

- [x] T030 [US2] Implement EmployeeService.GetByIdAsync with full profile loading in `backend/src/LeaveFlow.Infrastructure/Services/EmployeeService.cs`
- [x] T031 [US2] Implement EmployeeService.UpdateAsync with change tracking in `backend/src/LeaveFlow.Infrastructure/Services/EmployeeService.cs`
- [x] T032 [US2] Implement EmployeeService emergency contact CRUD methods (Add, Update, Delete)
- [x] T033 [US2] Implement EmployeesController GET /employees/{id} in `backend/src/LeaveFlow.Api/Controllers/EmployeesController.cs`
- [x] T034 [US2] Implement EmployeesController PUT /employees/{id} endpoint
- [x] T035 [US2] Implement EmployeesController emergency contact endpoints (GET, POST, PUT, DELETE)
- [x] T036 [P] [US2] Create employee-profile component in `frontend/src/app/features/hr/employees/employee-profile/` with tabbed sections (Personal, Employment, Emergency Contacts, Documents, History)
- [x] T037 [P] [US2] Add emergency contact form within employee-profile with primary contact toggle
- [x] T038 [US2] Implement employee search with filters (name, ID, department) in employee-list component

**Checkpoint**: User Story 2 complete - employee profiles can be viewed and updated

---

## Phase 5: User Story 3 - Employment Details Management (Priority: P1) ✅ COMPLETE

**Goal**: HR Admin can manage job titles, departments, employment types with history tracking

**Independent Test**: Update employee's department/title, verify change recorded in employment history

### Implementation for User Story 3

- [x] T039 [US3] Implement EmployeeService.UpdateEmploymentDetails with automatic EmploymentHistory creation in `backend/src/LeaveFlow.Infrastructure/Services/EmployeeService.cs`
- [x] T040 [US3] Implement EmployeesController GET /employees/{id}/history endpoint in `backend/src/LeaveFlow.Api/Controllers/EmployeesController.cs`
- [x] T041 [P] [US3] Add employment details edit form in employee-profile with effective date picker
- [x] T042 [P] [US3] Add employment history timeline view in employee-profile component
- [x] T043 [US3] Implement department filter in employee-list to show employees by department

**Checkpoint**: User Story 3 complete - employment changes tracked with history

---

## Phase 6: User Story 6 - Daily Attendance Tracking (Priority: P1) ✅ COMPLETE

**Goal**: Employees can check in and check out with timestamp recording

**Independent Test**: Employee checks in, time recorded, checks out, hours calculated correctly

### Implementation for User Story 6

- [x] T044 [US6] Implement AttendanceService.CheckIn in `backend/src/LeaveFlow.Infrastructure/Services/AttendanceService.cs` with duplicate prevention
- [x] T045 [US6] Implement AttendanceService.CheckOut with hours calculation in `backend/src/LeaveFlow.Infrastructure/Services/AttendanceService.cs`
- [x] T046 [US6] Implement AttendanceService.GetTodayAttendance for current user
- [x] T047 [US6] Implement AttendanceService.GetMyHistory with date range filter
- [x] T048 [US6] Implement AttendanceController POST /attendance/check-in in `backend/src/LeaveFlow.Api/Controllers/AttendanceController.cs`
- [x] T049 [US6] Implement AttendanceController POST /attendance/check-out endpoint
- [x] T050 [US6] Implement AttendanceController GET /attendance/today and GET /attendance/my-history endpoints
- [x] T051 [P] [US6] Create check-in component in `frontend/src/app/features/hr/attendance/check-in/` with large check-in/out buttons and current status display
- [x] T052 [P] [US6] Create my-attendance component showing personal attendance history with date range picker
- [x] T053 [US6] Add check-in widget to employee dashboard in `frontend/src/app/features/dashboard/`

**Checkpoint**: User Story 6 complete - employees can track their own attendance

---

## Phase 7: User Story 7 - Attendance Management by HR (Priority: P1) ✅ COMPLETE

**Goal**: HR Admin can view, edit, and manage attendance records for all employees

**Independent Test**: View all attendance, filter by date/department, manually correct a record, export data

### Implementation for User Story 7

- [x] T054 [US7] Implement AttendanceService.GetAllAsync with filters (date range, department, employee, status) in `backend/src/LeaveFlow.Infrastructure/Services/AttendanceService.cs`
- [x] T055 [US7] Implement AttendanceService.UpdateAsync for HR corrections with audit trail
- [x] T056 [US7] Implement AttendanceService.CreateManualEntry for HR to add attendance records
- [x] T057 [US7] Implement AttendanceService.GetSummary for attendance statistics
- [x] T058 [US7] Implement AttendanceService.ExportToExcel using ClosedXML
- [x] T059 [US7] Implement AttendanceController GET /attendance with pagination and filters in `backend/src/LeaveFlow.Api/Controllers/AttendanceController.cs`
- [x] T060 [US7] Implement AttendanceController PUT /attendance/{id} for HR corrections
- [x] T061 [US7] Implement AttendanceController POST /attendance/employee/{employeeId} for manual entries
- [x] T062 [US7] Implement AttendanceController GET /attendance/summary and GET /attendance/export endpoints
- [x] T063 [P] [US7] Create attendance-list component in `frontend/src/app/features/hr/attendance/attendance-list/` with filter panel and data table
- [x] T064 [P] [US7] Create attendance edit dialog for HR corrections with reason field
- [x] T065 [P] [US7] Create attendance-report component in `frontend/src/app/features/hr/attendance/attendance-report/` with summary cards and export button

**Checkpoint**: User Story 7 complete - HR has full attendance management capabilities

---

## Phase 8: User Story 4 - Organization Chart Visualization (Priority: P2) ✅ COMPLETE

**Goal**: Visual hierarchy showing departments and employees with reporting relationships

**Independent Test**: Navigate to org chart, see department tree with employees, click to view details

### Implementation for User Story 4

- [x] T066 [US4] Implement DepartmentService.GetOrgTree returning hierarchical structure in `backend/src/LeaveFlow.Infrastructure/Services/DepartmentService.cs`
- [x] T067 [US4] Implement DepartmentsController GET /departments/tree endpoint in `backend/src/LeaveFlow.Api/Controllers/DepartmentsController.cs`
- [x] T068 [P] [US4] Create org-chart component in `frontend/src/app/features/hr/employees/org-chart/` using Angular CDK Tree or D3.js
- [x] T069 [P] [US4] Implement org chart node expansion/collapse and zoom/pan functionality
- [x] T070 [US4] Add employee quick-view popup on org chart node click with link to full profile

**Checkpoint**: User Story 4 complete - org structure is visualized

---

## Phase 9: User Story 5 - Employee Offboarding (Priority: P2) ✅ COMPLETE

**Goal**: HR Admin can process employee departures with exit workflow

**Independent Test**: Initiate offboarding, set separation type and date, employee status changes to Inactive

### Implementation for User Story 5

- [x] T071 [US5] Implement EmployeeService.Offboard in `backend/src/LeaveFlow.Infrastructure/Services/EmployeeService.cs` with status change and EmploymentHistory (Terminated)
- [x] T072 [US5] Implement EmployeesController POST /employees/{id}/offboard in `backend/src/LeaveFlow.Api/Controllers/EmployeesController.cs`
- [x] T073 [P] [US5] Create offboarding dialog/form in `frontend/src/app/features/hr/employees/` with separation type, last day, and notes
- [x] T074 [US5] Add "Include Inactive" toggle to employee-list filter and show inactive with visual distinction
- [x] T075 [US5] Disable edit actions for inactive employees, show read-only profile

**Checkpoint**: User Story 5 complete - employees can be properly offboarded

---

## Phase 10: User Story 8 - Overtime Request and Approval (Priority: P2) ✅ COMPLETE

**Goal**: Employees submit OT requests, managers approve/reject

**Independent Test**: Employee submits OT request, manager sees in queue, approves, status updates

### Implementation for User Story 8

- [x] T076 [US8] Implement HRRequestService.SubmitOvertimeRequest in `backend/src/LeaveFlow.Infrastructure/Services/HRRequestService.cs`
- [x] T077 [US8] Implement HRRequestService.GetPendingOTRequests for managers (filter by direct reports)
- [x] T078 [US8] Implement HRRequestService.ApproveOTRequest and RejectOTRequest with notification
- [x] T079 [US8] Implement HRRequestsController overtime endpoints in `backend/src/LeaveFlow.Api/Controllers/HRRequestsController.cs` (GET, POST, POST approve/reject)
- [x] T080 [P] [US8] Create ot-request component in `frontend/src/app/features/hr/requests/ot-request/` with form for date, hours, reason
- [x] T081 [P] [US8] Create request-approval component in `frontend/src/app/features/hr/requests/request-approval/` with pending requests list
- [x] T082 [US8] Add approval/reject actions to request-approval with comments dialog

**Checkpoint**: User Story 8 complete - overtime workflow functional

---

## Phase 11: User Story 9 - Work Schedule & Shift Management (Priority: P2) ✅ COMPLETE

**Goal**: HR Admin can define schedules and assign employees to them

**Independent Test**: Create schedule, assign employees, attendance validation uses assigned schedule

### Implementation for User Story 9

- [x] T083 [US9] Implement WorkScheduleService.AssignEmployees in `backend/src/LeaveFlow.Infrastructure/Services/WorkScheduleService.cs`
- [x] T084 [US9] Implement WorkScheduleService.SetDefault for company default schedule
- [x] T085 [US9] Update AttendanceService to use employee's assigned WorkSchedule for anomaly detection (late, early departure flags)
- [x] T086 [US9] Implement WorkSchedulesController POST /schedules/{id}/assign and POST /schedules/{id}/set-default in `backend/src/LeaveFlow.Api/Controllers/WorkSchedulesController.cs`
- [x] T087 [P] [US9] Add employee assignment dialog to schedule-form component
- [x] T088 [US9] Show assigned schedule in employee-profile and highlight attendance anomalies based on schedule

**Checkpoint**: User Story 9 complete - schedules can be managed and assigned

---

## Phase 12: User Story 10 - Remote/WFH Request and Tracking (Priority: P3) ✅ COMPLETE

**Goal**: Employees can request WFH, managers approve, attendance reflects WFH status

**Independent Test**: Employee submits WFH request, manager approves, attendance shows WFH status on that day

### Implementation for User Story 10

- [x] T089 [US10] Implement HRRequestService.SubmitWFHRequest in `backend/src/LeaveFlow.Infrastructure/Services/HRRequestService.cs`
- [x] T090 [US10] Implement HRRequestService.GetPendingWFHRequests and approval methods
- [x] T091 [US10] Update AttendanceService to set status="WFH" when approved WFH exists for date
- [x] T092 [US10] Implement HRRequestsController WFH endpoints in `backend/src/LeaveFlow.Api/Controllers/HRRequestsController.cs`
- [x] T093 [P] [US10] Create wfh-request component in `frontend/src/app/features/hr/requests/wfh-request/` with date picker and reason
- [x] T094 [US10] Add WFH requests to request-approval component alongside OT requests
- [x] T095 [US10] Style WFH days distinctly in attendance-list and my-attendance components

**Checkpoint**: User Story 10 complete - WFH tracking functional

---

## Phase 13: Polish & Cross-Cutting Concerns ✅ COMPLETE
 
 **Purpose**: Improvements that affect multiple user stories
 
 - [x] T096 [P] Add sidebar navigation links for HR module in `frontend/src/app/layout/sidebar/sidebar.component.ts`
 - [x] T097 [P] Add HR Admin role check to sidebar to show/hide HR menu items
 - [x] T098 [P] Implement employee data export (Excel) endpoint and frontend button in employee-list
 - [x] T099 [P] Add form validation messages and error handling across all HR components
 - [x] T100 [P] Add loading states and micro-animations to check-in button
 - [x] T101 [P] Add responsive layouts for mobile viewing of HR components
 - [x] T102 Verify all multi-tenant queries filter by CompanyId across services
 - [x] T103 Run quickstart.md validation - verify all setup steps work
 - [x] T104 Update GEMINI.md with 008-hr-system changes and new technologies

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-12)**: All depend on Foundational phase completion
  - **P1 Stories (US1-3, US6-7)**: Core functionality - implement first
  - **P2 Stories (US4-5, US8-9)**: Enhanced features - after P1
  - **P3 Stories (US10)**: Nice-to-have - after P2
- **Polish (Phase 13)**: Depends on all user stories being complete

### User Story Dependencies

| Story | Can Start After | Dependencies on Other Stories |
|-------|-----------------|-------------------------------|
| US1 - Onboarding | Phase 2 | None (creates employees) |
| US2 - Profile Mgmt | Phase 2 | None (but needs US1 employees to test) |
| US3 - Employment Details | Phase 2 | None (but needs US1 employees) |
| US6 - Attendance | Phase 2 | None (employees needed) |
| US7 - HR Attendance | Phase 2 | US6 creates attendance records |
| US4 - Org Chart | Phase 2 | None (uses departments/employees) |
| US5 - Offboarding | Phase 2 | US1 creates employees to offboard |
| US8 - Overtime | Phase 2 | None (employee submits) |
| US9 - Schedules | Phase 2 | US6/7 for attendance integration |
| US10 - WFH | Phase 2 | US8 pattern, US6/7 attendance |

### Parallel Opportunities

Within each story, tasks marked [P] can run in parallel:
- Backend entity + Frontend component in parallel
- Multiple frontend components in parallel
- Multiple controllers in parallel (different files)

---

## Parallel Example: Phase 2 (Foundational)

```bash
# Launch parallel foundational tasks:
Task T017: Create department-list component
Task T018: Create schedule-list component
# These are independent UI components

# Launch parallel after T012:
Task T013: DepartmentService (depends on entities)
Task T015: WorkScheduleService (depends on entities)
```

## Parallel Example: User Story 1

```bash
# After T020-T025 (backend complete), launch parallel:
Task T026: employee-form component
Task T027: document upload component
Task T028: employee-list component
# All are independent frontend components
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 6)

1. Complete Phase 1: Setup (T001-T011)
2. Complete Phase 2: Foundational (T012-T019)
3. Complete Phase 3: User Story 1 - Onboarding (T020-T029)
4. Complete Phase 6: User Story 6 - Attendance (T044-T053)
5. **STOP and VALIDATE**: Can onboard employees and track attendance
6. Demo/Deploy MVP

### Full P1 Delivery

After MVP, add remaining P1 stories:
- Phase 4: US2 - Profile Management
- Phase 5: US3 - Employment Details
- Phase 7: US7 - HR Attendance Management

### Incremental P2/P3

Add P2 stories (US4, US5, US8, US9) then P3 (US10) based on priority.

---

## Summary

| Phase | Stories | Tasks | Effort |
|-------|---------|-------|--------|
| Phase 1: Setup | - | 11 | Foundation |
| Phase 2: Foundational | - | 8 | Blocking |
| Phase 3: US1 Onboarding | P1 | 10 | MVP |
| Phase 4: US2 Profile | P1 | 9 | Core |
| Phase 5: US3 Employment | P1 | 5 | Core |
| Phase 6: US6 Attendance | P1 | 10 | MVP |
| Phase 7: US7 HR Attendance | P1 | 13 | Core |
| Phase 8: US4 Org Chart | P2 | 5 | Enhanced |
| Phase 9: US5 Offboarding | P2 | 5 | Enhanced |
| Phase 10: US8 Overtime | P2 | 7 | Enhanced |
| Phase 11: US9 Schedules | P2 | 6 | Enhanced |
| Phase 12: US10 WFH | P3 | 7 | Nice-to-have |
| Phase 13: Polish | - | 9 | Finalization |
| **TOTAL** | 10 stories | **105 tasks** | |

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- MVP scope: User Stories 1 + 6 (Onboarding + Attendance)
