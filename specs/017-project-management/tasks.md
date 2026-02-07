# Implementation Tasks: Project Management Module

**Feature Branch**: `017-project-management`
**Based on**: [plan.md](./plan.md) and [spec.md](./spec.md)

## Phase 1: Setup & Infrastructure
**Goal**: Initialize project structure, database schema, and core scaffolding.

- [x] T001 [P] Create directory structure for Backend (Controllers, Services, Repositories) in `backend/src/SaasFlow.Api` and `backend/src/SaasFlow.Infrastructure`
- [x] T002 [P] Create directory structure for Frontend feature in `frontend/src/app/features/pm-projects` including components, services, models
- [x] T003 [P] Define `PMProject` entity in `backend/src/SaasFlow.Core/Entities/ProjectManagement/PMProject.cs`
- [x] T004 [P] Define `PMProjectTask` entity with self-reference in `backend/src/SaasFlow.Core/Entities/ProjectManagement/PMProjectTask.cs`
- [x] T005 Define IProjectManagementService interface in `backend/src/SaasFlow.Core/Interfaces/IProjectManagementService.cs`
- [x] T006 Implement ProjectManagementService in `backend/src/SaasFlow.Infrastructure/Services/ProjectManagementService.cs`
- [x] T007 Register ProjectManagement entities in `backend/src/SaasFlow.Infrastructure/Data/AppDbContext.cs`
- [x] T008 [P] Create EF Core migration for PMProject and PMProjectTask tables in `backend/src/SaasFlow.Infrastructure/Data/Migrations`
- [x] T009 Apply database migration to update schema
- [x] T010 Register ProjectManagementService in `backend/src/SaasFlow.Api/Program.cs` or dependency injection setup
- [x] T011 Create `PMProjectStatus` and `PMTaskStatus` enums in `backend/src/SaasFlow.Core/Enums` and `frontend/src/app/features/pm-projects/models`

## Phase 2: User Story 1 - Create and Configure a Project (P1)
**Goal**: Enable project creation, listing, and basic management.

- [x] T012 [P] [US1] Create Project DTOs (Create, Update, Read) in `backend/src/SaasFlow.Core/DTOs/ProjectManagement`
- [x] T013 [US1] Implement CreateProject and GetProject methods in `backend/src/SaasFlow.Infrastructure/Services/ProjectManagementService.cs`
- [x] T014 [US1] Create `PMProjectsController` with Create and Get endpoints in `backend/src/SaasFlow.Api/Controllers/PMProjectsController.cs`
- [x] T015 [US1] Implement ListProjects method with CompanyId filtering in `backend/src/SaasFlow.Infrastructure/Services/ProjectManagementService.cs`
- [x] T016 [P] [US1] Create Angular `PMProject` model in `frontend/src/app/features/pm-projects/models/pm-project.model.ts`
- [x] T017 [US1] Create `PMProjectService` with create/get/list methods in `frontend/src/app/features/pm-projects/services/pm-project.service.ts`
- [x] T018 [US1] Create `ProjectListComponent` to display table of projects in `frontend/src/app/features/pm-projects/components/project-list/project-list.component.ts`
- [x] T019 [US1] Create `CreateProjectDialogComponent` for new project input in `frontend/src/app/features/pm-projects/components/create-project-dialog/create-project-dialog.component.ts`
- [x] T020 [US1] Add "Projects" route to `frontend/src/app/features/pm-projects/pm.routes.ts` and app routes
- [x] T021 [US1] Implement server-side validation for Start/End date logic in `backend/src/SaasFlow.Infrastructure/Services/ProjectManagementService.cs`


## Phase 3: User Story 2 - Build Task Hierarchy (P1)
**Goal**: Allow creation of tasks and subtasks in a tree structure.

- [x] T022 [P] [US2] Create PMProjectTask DTOs (Create, Update, Read) in `backend/src/SaasFlow.Core/DTOs/ProjectManagement/PMProjectTaskDtos.cs`
- [x] T023 [P] [US2] Create Angular `PMProjectTask` model in `frontend/src/app/features/pm-projects/models/pm-project-task.model.ts`
- [x] T024 [US2] Implement CreateTask (support parentId) and GetTaskTree in `backend/src/SaasFlow.Infrastructure/Services/ProjectManagementService.cs`
- [x] T025 [US2] Create `PMProjectTasksController` with CRUD endpoints in `backend/src/SaasFlow.Api/Controllers/PMProjectTasksController.cs`
- [x] T026 [US2] Add task management methods to `PMProjectService` in `frontend/src/app/features/pm-projects/services/pm-project.service.ts`
- [x] T027 [US2] Create `TaskTreeComponent` with custom tree in `frontend/src/app/features/pm-projects/components/task-tree/task-tree.component.ts`
- [x] T028 [US2] Implement visual indentation and expand/collapse logic in `TaskTreeComponent`
- [x] T029 [US2] Implement "Add Child Task" action in UI dialog with parent selection
- [x] T030 [US2] Ensure backend recursion handles 3 levels efficiently with materialized path

## Phase 4: User Story 3 - Track and Calculate Progress (P1)
**Goal**: Implement automatic progress rollup from leaf tasks to project level.

- [x] T031 [US3] Implement `CalculateProgress` logic in `ProjectManagementService.cs` (Leaf -> Parent -> Project recursion)
- [x] T032 [US3] Trigger progress calculation on Task Update/Create/Delete in `ProjectManagementService.cs`
- [x] T033 [US3] Update `ProjectTask` entity to store calculated progress (or compute on fly if decided in research)
- [x] T034 [US3] Implement "Update Progress" endpoint for leaf tasks in `ProjectTasksController.cs`
- [x] T035 [US3] Add progress bars in `ProjectListComponent` and `TaskTreeComponent`
- [x] T036 [US3] Add validation: Block manual progress edit on parent tasks in Backend
- [x] T037 [US3] Implement Task Completion logic (Status=Completed -> Progress=100%) in Backend

## Phase 5: User Story 4 - View and Navigate Task List (P2)
**Goal**: Enhanced list view with sorting, filtering, and rich columns.

- [x] T038 [US4] Update `TaskTreeComponent` to support tabular layout (TreeTable) with columns (Start, End, Duration, Responsible)
- [x] T039 [US4] Implement sorting logic in `TaskTreeComponent` (client-side or server-side depending on research)
- [x] T040 [US4] Implement filtering inputs (Status, Date Range, Responsible) in `TaskTreeComponent`
- [x] T041 [US4] Add `ResponsibleUserId` filtering support in Backend `GetProjectTasks`
- [x] T042 [US4] Implement virtual scrolling for performance if task count > 50 (using CDK Virtual Scroll)

## Phase 6: User Story 5 - Edit Task Details (P2)
**Goal**: Inline and detailed editing capabilities.

- [x] T043 [US5] Create `TaskDetailPanelComponent` (Slide-over or side panel) in `frontend/src/app/features/projects/components/task-detail-panel/`
- [x] T044 [US5] Implement Reactive Form for full task editing in `TaskDetailPanelComponent`
- [x] T045 [US5] Implement inline editing for Status cell in `TaskTreeComponent`
- [x] T046 [US5] Connect updates to `ProjectService.updateTask` and refresh tree state (preserving expansion)

## Phase 7: User Story 6 - Manage Permissions (P3)
**Goal**: Enforce ownership and control rules.

- [x] T047 [US6] Add authorization checks in `ProjectManagementService`: Only Owner can add/delete tasks
- [x] T048 [US6] Add authorization checks: Only Assignee or Owner can update task progress
- [x] T049 [US6] Update Frontend UI to disable actions (Add/Delete) based on current user role vs Project Owner
- [x] T050 [US6] Verify Tenant isolation in all queries (CompanyId check)

## Phase 8: Polish & Refine
**Goal**: Final clean up, translations, and UX improvements.

- [x] T051 Add English/Thai translations for all labels and statuses in `src/assets/i18n/`
- [x] T052 Style components with Tailwind CSS to match application theme (Colors, Spacing, Typography)
- [x] T053 Verify responsive layout for smaller screens (if applicable)
- [x] T054 [P] Run final integration tests and verify all Acceptance Scenarios from spec.md
- [x] T055 [US2] Implement drag-and-drop task reordering with hierarchy preservation and backend persistence

## Dependencies
- Tasks in Phase 1 must be completed before any User Story tasks.
- US1 (Project Creation) is blocking for US2.
- US2 (Task Hierarchy) is blocking for US3, US4, US5.
- US6 can be implemented anytime after US2 but best left for end.
