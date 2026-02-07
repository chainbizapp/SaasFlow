# Feature Specification: Task Tracking & Kanban Module

**Feature Branch**: `013-task-tracking`  
**Created**: 2026-01-27  
**Status**: Draft  
**Input**: User description from prompt

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
-->

### User Story 1 - Task Definition & Planning (Priority: P1)

Staff members need to define tasks with focus on outcomes (Objective, DoD) and size them appropriately (S/M) to ensure work is broken down into deliverable chunks.

**Why this priority**: Core philosophy of the module; prevents vague, long-running tasks.

**Independent Test**: Can be tested by creating tasks with various attributes and verifying validation rules (e.g., rejecting tasks without DoD or valid size).

**Acceptance Scenarios**:

1. **Given** a Staff user, **When** creating a new task, **Then** they MUST provide an Objective, Definition of Done (DoD), and Evidence Type.
2. **Given** a Staff user, **When** creating a task, **Then** they can ONLY select Size 'S' (~1 day) or 'M' (~2 days).
3. **Given** a Staff user, **When** attempting to assist a task without a DoD, **Then** the system prevents creation.
4. **Given** a task, **When** it is in "Backlog" or "Ready", **Then** the Owner can be assigned.

---

### User Story 2 - Kanban Execution & Evidence Submission (Priority: P1)

Staff members move tasks through the Kanban board, adhering to WIP limits and providing actual evidence of work.

**Why this priority**: Enables the actual execution and visibility of work.

**Independent Test**: Simulate a user moving tasks across columns, hitting WIP limits, and attaching evidence files/links.

**Acceptance Scenarios**:

1. **Given** a Staff user with 2 tasks in "In Progress", **When** attempting to move a 3rd task to "In Progress", **Then** the system prevents the move (WIP Limit reached).
2. **Given** a task in "In Progress", **When** moving to "Review", **Then** the user MUST provide the actual Evidence (File, Link, Screenshot) matching the defined Evidence Type.
3. **Given** a task in "In Progress", **When** it becomes blocked, **Then** the user can move it to "Blocked" but MUST provide a Blocker reason.

---

### User Story 3 - Manager Review & Approval (Priority: P1)

Managers review tasks in the "Review" column to verify the evidence matches the DoD before marking them as "Done".

**Why this priority**: Ensures quality control and that the "Outcome-based" promise is kept.

**Independent Test**: Manager logging in, viewing "Review" column, inspecting evidence, and approving/rejecting.

**Acceptance Scenarios**:

1. **Given** a task in "Review", **When** a Staff user attempts to move it to "Done", **Then** the system prevents the action (Manager only).
2. **Given** a Manager, **When** viewing a task in "Review", **Then** they can see the referenced Evidence (e.g., click the link or view image).
3. **Given** a Manager, **When** approving a task, **Then** the task moves to "Done".
4. **Given** a Manager, **When** rejecting a task, **Then** the task moves back to "In Progress" (or "Ready") with a comment.

---

### User Story 4 - Daily Async Updates (Priority: P2)

Staff submit a daily update linked to their tasks to provide visibility without synchronous meetings.

**Why this priority**: Replaces daily standups and provides context for the dashboard.

**Independent Test**: User submitting a form with Done/Doing/Blocked items, verifying it appears in the log.

**Acceptance Scenarios**:

1. **Given** a Staff user, **When** it is a workday, **Then** they can submit a Daily Update listing what was Done, what is Doing, and Blockers.
2. **Given** a Daily Update, **When** submitted, **Then** it links to specific Task records where possible.
3. **Given** a missing update, **When** viewing the dashboard, **Then** a visual gap is shown (no penalty, just transparency).

---

### User Story 5 - Dashboard & Insights (Priority: P2)

Managers and Admins view high-level metrics to understand team health without micromanagement.

**Why this priority**: Provides the "manager can see progress in < 5 mins" goal.

**Independent Test**: specific metrics calculations based on dummy task data.

**Acceptance Scenarios**:

1. **Given** a Dashboard, **When** loaded, **Then** it shows Task Throughput and Cycle Time.
2. **Given** a Dashboard, **When** loaded, **Then** it shows the Blocked Rate and Aging Tasks list.
3. **Given** a Dashboard, **When** viewing metrics, **Then** NO time-based or "online status" metrics are displayed.

### Edge Cases

- **EC-001: Manager Unavailability**: If a Manager is unavailable, tasks in "Review" may stall. System should allow Admin to override or reassign Reviewer.
- **EC-002: Rejection Flow**: When a task is rejected from "Review" back to "In Progress", the "Days in Progress" counter continues (or system flags it as "Returned").
- **EC-003: Deleted Evidence**: If external evidence (link) becomes invalid, the task cannot be verified. This is a process issue, not system, but system could verify link reachability if possible.
- **EC-004: Flexible Hours**: Updates and task moves can happen at any time (24/7), but "Daily Update" logic needs to define the "Day" boundary (e.g., cutoff time or server time).

## Requirements *(mandatory)*

### Assumptions & Dependencies

- **Assumption**: Users have reliable internet for "Async" updates; offline mode is out of scope for MVP.
- **Assumption**: "Manager" role hierarchy is already defined in the core SaaS platform.
- **Dependency**: Relies on Core Auth module for User identification and Roles.

### Functional Requirements

- **FR-001**: System MUST allow creating Tasks with mandatory fields: Objective, Definition of Done, Evidence Type, Size (S/M), and Owner.
- **FR-002**: System MUST enforce WIP limits per user (default 2) for the "In Progress" column.
- **FR-003**: System MUST require valid Evidence content (URL, File, etc.) before a task can be moved to "Review".
- **FR-004**: System MUST restrict the "Review" -> "Done" transition to users with Manager role.
- **FR-005**: System MUST log all column transitions in an Activity Log.
- **FR-006**: System MUST allow users to submit one Daily Update per day containing Done, Doing, and Blocked sections.
- **FR-007**: System MUST highlight tasks that have been in "In Progress" for more than 2 days.
- **FR-008**: System MUST support standard columns: Backlog, Ready, In Progress, Blocked, Review, Done.
- **FR-009**: System MUST allow Managers to configure Board settings (e.g. modify WIP limits).
- **FR-010**: System MUST NOT track or display generic "hours worked", "online status", or input activity (mouse/keyboard).

### Key Entities *(include if feature involves data)*

- **Board**: Container for tasks, representing a team or project context.
- **Column**: Steps in the workflow (Backlog, Ready, In Progress, etc.).
- **Task**: The core unit of work with Objective, DoD, Evidence, Size, Status.
- **TaskEvidence**: The actual artifact provided by the user (URL, File path).
- **DailyUpdate**: A record of a user's daily status report.
- **ActivityLog**: Immutable record of changes (transitions, comments).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Managers can determine the status of all active tasks and blockers in under 5 minutes using the dashboard.
- **SC-002**: 100% of tasks in the "Done" column have accessible, auditable evidence attached.
- **SC-003**: Zero tasks remain in "In Progress" for > 4 days without being flagged or split (enforcing the 1-2 day size rule).
- **SC-004**: Users can submit their Daily Async Update in under 5 minutes.
