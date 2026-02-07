---
description: "Task list for Task Tracking & Kanban feature"
---

# Tasks: Task Tracking & Kanban

**Input**: Design documents from `/specs/013-task-tracking/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Playwright tests are requested explicitly in the plan. These will be included for each User Story.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create Playwright test configuration in `frontend/playwright.config.ts` if missing
- [x] T002 Ensure Angular CDK DragDrop module is imported in `frontend/src/app/shared/shared.module.ts` or `app.config.ts`

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Create `TaskBoard` entity in `backend/src/SaasFlow.Core/Entities/TaskTracking/TaskBoard.cs`
- [x] T004 Create `TaskColumn` entity in `backend/src/SaasFlow.Core/Entities/TaskTracking/TaskColumn.cs`
- [x] T005 Create `TaskItem` entity in `backend/src/SaasFlow.Core/Entities/TaskTracking/TaskItem.cs`
- [x] T006 Create `TaskEvidence` entity in `backend/src/SaasFlow.Core/Entities/TaskTracking/TaskEvidence.cs`
- [x] T007 Create `TaskActivityLog` entity in `backend/src/SaasFlow.Core/Entities/TaskTracking/TaskActivityLog.cs`
- [x] T008 [P] Configure EF Core for `TaskTracking` entities in `backend/src/SaasFlow.Infrastructure/Data/AppDbContext.cs`
- [x] T009 Create Migration `AddTaskTracking` and update database

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Task Definition & Planning (Priority: P1) 🎯 MVP

**Goal**: Staff members define tasks with Objective, DoD, Evidence Type, and size (S/M).

**Independent Test**: Create a task via API/UI and verify it exists with correct attributes.

### Tests for User Story 1 ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T010 [US1] Create Playwright test for Task Creation in `frontend/tests/task-creation.spec.ts`

### Implementation for User Story 1

- [x] T011 [US1] Create `CreateTaskDto` in `backend/src/SaasFlow.Api/Dtos/TaskTracking/CreateTaskDto.cs`
- [x] T012 [US1] Implement `ITaskService` creation logic in `backend/src/SaasFlow.Infrastructure/Services/TaskTracking/TaskService.cs`
- [x] T013 [US1] Create `TasksController` in `backend/src/SaasFlow.Api/Controllers/TaskTracking/TasksController.cs` (Create Endpoint)
- [x] T014 [US1] Create `TaskService` (Frontend) in `frontend/src/app/features/tasks/services/task.service.ts`
- [x] T015 [US1] Create `TaskModalComponent` in `frontend/src/app/features/tasks/components/task-modal/task-modal.component.ts`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Kanban Execution & Evidence (Priority: P1)

**Goal**: Move tasks through columns, enforcing WIP limits and Evidence attachment.

**Independent Test**: Move task to "Review" -> Fail. Attach Evidence -> Move to "Review" -> Success.

### Tests for User Story 2 ⚠️

- [x] T016 [US2] Create Playwright test for Drag & Drop and Evidence in `frontend/tests/task-kanban.spec.ts`

### Implementation for User Story 2

- [x] T017 [US2] update `ITaskService` with Move logic and WIP check in `backend/src/SaasFlow.Infrastructure/Services/TaskTracking/TaskService.cs`
- [x] T018 [US2] Implement `TaskEvidenceService` in `backend/src/SaasFlow.Infrastructure/Services/TaskTracking/TaskEvidenceService.cs` (File storage)
- [x] T019 [US2] Add Move and Evidence endpoints to `TasksController` in `backend/src/SaasFlow.Api/Controllers/TaskTracking/TasksController.cs`
- [x] T020 [US2] Create `BoardComponent` with CdkDropList in `frontend/src/app/features/tasks/components/board/board.component.ts`
- [x] T021 [US2] Create `TaskCardComponent` in `frontend/src/app/features/tasks/components/task-card/task-card.component.ts`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Manager Review & Approval (Priority: P1)

**Goal**: Managers review tasks in "Review" column before they go to "Done".

**Independent Test**: Staff try to move "Review" to "Done" -> Fail. Manager try -> Success.

### Tests for User Story 3 ⚠️

- [x] T022 [US3] Create Playwright test for Manager Review logic in `frontend/tests/task-review.spec.ts`

### Implementation for User Story 3

- [x] T023 [US3] Update `TaskService` Move logic to enforce Manager role for "Review"->"Done" in `backend/src/SaasFlow.Infrastructure/Services/TaskTracking/TaskService.cs`
- [x] T024 [US3] Add Role check in `BoardComponent` drag predicate in `frontend/src/app/features/tasks/components/board/board.component.ts`

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: User Story 4 - Daily Async Updates (Priority: P2)

**Goal**: Submit daily outcome-based updates.

**Independent Test**: Submit update, verify log.

### Tests for User Story 4 ⚠️

- [x] T025 [US4] Create Playwright test for Daily Update in `frontend/tests/task-daily-update.spec.ts`

### Implementation for User Story 4

- [x] T026 [US4] Create `TaskDailyUpdate` entity in `backend/src/SaasFlow.Core/Entities/TaskTracking/TaskDailyUpdate.cs`
- [x] T027 [US4] Create `DailyUpdatesController` in `backend/src/SaasFlow.Api/Controllers/TaskTracking/DailyUpdatesController.cs`
- [x] T028 [US4] Create `DailyUpdateComponent` (Form) in `frontend/src/app/features/tasks/components/daily-update/daily-update.component.ts`

---

## Phase 7: User Story 5 - Dashboard & Insights (Priority: P2)

**Goal**: Manager visibility without micromanagement.

**Independent Test**: View Dashboard with dummy data.

### Tests for User Story 5 ⚠️

- [x] T029 [US5] Create Playwright test for Dashboard Load in `frontend/tests/task-dashboard.spec.ts`

### Implementation for User Story 5

- [x] T030 [US5] Implement Metrics logic in `TaskService` or `DashboardService` in `backend/src/SaasFlow.Infrastructure/Services/TaskTracking/TaskService.cs`
- [x] T031 [US5] Add Metrics endpoint to `TasksController` in `backend/src/SaasFlow.Api/Controllers/TaskTracking/TasksController.cs`
- [x] T032 [US5] Create `TaskDashboardComponent` in `frontend/src/app/features/tasks/components/dashboard/dashboard.component.ts`

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T033 [P] Add Navigation link to Task Module in `frontend/src/app/layout/sidebar/sidebar.component.ts`
- [x] T034 Run full Playwright suite to ensure no regressions
- [x] T035 Verify "No Time Tracking" rule (Audit code for forbidden metrics)

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Key dependency on US1 (need tasks to move)
- **User Story 3 (P1)**: Can start after Foundational (Phase 2) - Dependency on US2 (need tasks in Review)
- **User Story 4 (P2)**: Independent
- **User Story 5 (P2)**: Independent

### Within Each User Story

- Tests (Playwright) MUST be written and FAIL before implementation
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

## Implementation Strategy

### MVP First (User Story 1, 2, 3)

1. Complete Setup + Foundational
2. Implement **US1** (Create Tasks)
3. Implement **US2** (Move Tasks + Evidence)
4. Implement **US3** (Manager Review)
5. **STOP and VALIDATE**: MVP is ready.
6. Then US4 and US5 can follow.

