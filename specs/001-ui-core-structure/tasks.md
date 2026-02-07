---

description: "Task list template for feature implementation"
---

# Tasks: UI Core Structure & Dashboard

**Input**: Design documents from `/specs/001-ui-core-structure/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Tests are OPTIONAL. None explicitly requested beyond standard Angular setup capabilities, but structure will be prepared.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project structure per implementation plan
- [x] T002 Initialize Angular workspace with `ng new` in `frontend/`
- [x] T003 [P] Configure Tailwind CSS (Vanilla) in `frontend/tailwind.config.js` and `frontend/src/styles.css`
- [x] T004 [P] Configure proxy.conf.json for future API redirection (if needed)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Setup Core Module structure (`frontend/src/app/core/`) for Services and Guards
- [x] T006 [P] Implement Mock HttpInterceptor for Auth in `frontend/src/app/core/interceptors/mock-auth.interceptor.ts`
- [x] T007 [P] Create Layout Component (Sidebar + Router Outlet) in `frontend/src/app/layout/main-layout/`
- [x] T008 [P] Setup Routing structure in `frontend/src/app/app.routes.ts` (Lazy loading config)
- [x] T009 Define core interfaces (User, LeaveRequest) in `frontend/src/app/core/models/` based on data-model.md
- [x] T010 Setup `frontend/src/app/shared/` directory for reusable UI components

**Checkpoint**: Foundation ready - User Story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Dashboard Overview (Priority: P1) 🎯 MVP

**Goal**: Comprehensive dashboard with leave balances and statistics

**Independent Test**: Load root URL, verify 3 balance cards with correct style and mock values.

### Implementation for User Story 1

- [x] T011 [P] [US1] Create LeaveBalance interface in `frontend/src/app/core/models/leave-balance.model.ts`
- [x] T012 [P] [US1] Implement MockDashboardService in `frontend/src/app/core/mock/mock-dashboard.service.ts` (Returns SC-001 data)
- [x] T013 [US1] Create Dashboard Feature Module/Component in `frontend/src/app/features/dashboard/`
- [x] T014 [US1] Implement Balance Card Component in `frontend/src/app/features/dashboard/components/balance-card/` (Props: type, days, total)
- [x] T015 [US1] Implement CSS-only chart approximation in Balance Card (FR-004)
- [x] T016 [US1] Assemble Dashboard Page with Sick/Vacation/Personal cards
- [x] T017 [US1] Verify responsive stacking (Mobile View) per FR-003

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - App Navigation (Priority: P1)

**Goal**: Sidebar navigation menu for accessing application sections

**Independent Test**: Sidebar visible with all items, highlights active route.

### Implementation for User Story 2

- [x] T018 [P] [US2] update MainLayout to include Sidebar Component in `frontend/src/app/layout/sidebar/`
- [x] T019 [US2] Implement navigation items (Requests, Calendar, etc.) matching FR-001
- [x] T020 [US2] Implement "Active Route" highlighting logic in Sidebar
- [x] T021 [US2] Implement Mobile "Hamburger" Drawer logic (FR-011 Clarification)
- [x] T022 [US2] Implement "User Profile" Popover (Settings/Logout) in Sidebar footer (FR-011)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - New Leave Request UI (Priority: P2)

**Goal**: Form to request new leave

**Independent Test**: Form elements visible and interactive.

### Implementation for User Story 3

- [x] T023 [P] [US3] Create LeaveRequest Form Component in `frontend/src/app/features/dashboard/components/request-form/`
- [x] T024 [US3] Add Date Inputs (Native) for Start/End Date (FR-005)
- [x] T025 [US3] Add Leave Type Select and Reason Textarea (FR-005)
- [x] T026 [US3] Integrate Form into Dashboard Layout (Bottom Section)

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: User Story 4 - Recent Requests List (Priority: P2)

**Goal**: List of recent leave requests

**Independent Test**: Table displays mock rows with correct status badges.

### Implementation for User Story 4

- [x] T027 [P] [US4] Create Mock Recent Requests data in `frontend/src/app/core/mock/mock-requests.service.ts`
- [x] T028 [US4] Create RecentRequests Widget in `frontend/src/app/features/dashboard/components/recent-requests/`
- [x] T029 [US4] Implement Status Badge Component (Green/Yellow/Red) (FR-007)
- [x] T030 [US4] Integrate Widget into Dashboard Layout

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T031 Verify Tailwind typography and rounded corners (FR-009)
- [x] T032 Ensure responsive behavior across all components (SC-002)
- [x] T033 Verify load performance < 100ms (SC-004)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2)
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - Independent of US1
- **User Story 3 (P2)**: Ideally after US1 (adds to dashboard)
- **User Story 4 (P2)**: Ideally after US1 (adds to dashboard)

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: Dashboard Overview (US1)
4. Complete Phase 4: Navigation (US2)
5. **STOP and VALIDATE**: Verify Dashboard rendering and Navigation
