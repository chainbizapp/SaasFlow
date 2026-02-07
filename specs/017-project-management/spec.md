# Feature Specification: Project Management Module

**Feature Branch**: `017-project-management`
**Created**: 2026-02-06
**Status**: Draft
**Input**: User description: "Add a Project Management feature that provides structured project and task tracking similar to Microsoft Project, focusing on clarity, hierarchy, and progress visibility for enterprise users."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create and Configure a Project (Priority: P1)

A project manager creates a new project by providing a name, start date, end date, and assigning themselves as the project owner. The system automatically calculates the project duration and sets the initial status to "Draft" with 0% progress. The project appears in the project list and is ready for tasks to be added.

**Why this priority**: Without a project container, no tasks or hierarchy can exist. This is the foundational capability that everything else depends on.

**Independent Test**: Can be fully tested by creating a project with all required fields and verifying it appears in the project list with correct duration calculation. Delivers value as a project registry even without tasks.

**Acceptance Scenarios**:

1. **Given** a logged-in user with project creation permissions, **When** they fill in project name, start date, end date, and project owner, **Then** the project is created with status "Draft", 0% progress, and duration auto-calculated as the number of calendar days between start and end date.
2. **Given** a user creating a project, **When** the end date is before the start date, **Then** the system displays a validation error and prevents project creation.
3. **Given** an existing project, **When** the project owner edits the project details (name, dates, status), **Then** the changes are saved and the duration is recalculated.
4. **Given** the project list view, **When** a user views their projects, **Then** they see project name, owner, status, date range, and overall progress for each project.

---

### User Story 2 - Build Task Hierarchy Within a Project (Priority: P1)

A project manager adds top-level tasks to a project and creates child tasks (subtasks) beneath them, forming a tree structure. Each task has a name, start date, end date, responsible person, and status. The hierarchy is displayed as an indented list with expand/collapse controls.

**Why this priority**: The hierarchical task structure is the core differentiating feature of this module. Without it, the feature is just a flat task list with no advantage over existing tools.

**Independent Test**: Can be tested by creating a project, adding 3 top-level tasks, adding 2 child tasks under one of them, and verifying the tree renders correctly with expand/collapse working. Delivers value as a structured work breakdown.

**Acceptance Scenarios**:

1. **Given** an existing project, **When** a user adds a new top-level task with name, dates, and responsible person, **Then** the task appears in the project's task list with status "Not Started" and 0% progress.
2. **Given** an existing task, **When** a user adds a child task, **Then** the child task appears indented under the parent task with an expand/collapse toggle on the parent.
3. **Given** a parent task with child tasks, **When** the user clicks the collapse icon, **Then** all child tasks are hidden and only the parent task row is visible.
4. **Given** a collapsed parent task, **When** the user clicks the expand icon, **Then** all direct child tasks become visible (nested children remain in their own expand/collapse state).
5. **Given** a task hierarchy, **When** a task at depth level 2 has children added, **Then** the system supports at least 3 levels of nesting (parent → child → grandchild).

---

### User Story 3 - Track and Calculate Progress (Priority: P1)

A task owner updates the progress percentage (0-100) on their assigned leaf tasks. The system automatically calculates parent task progress as the average of its children's progress, and project progress as the average of all top-level task progress. Progress is visible at every level of the hierarchy.

**Why this priority**: Automatic progress rollup is essential for project visibility. Without it, managers cannot gauge overall project health from a single view.

**Independent Test**: Can be tested by creating a 2-level hierarchy (1 parent with 3 children), updating child progress values to 30%, 60%, and 90%, and verifying the parent shows 60% and the project shows the correct aggregate.

**Acceptance Scenarios**:

1. **Given** a leaf task (no children), **When** the responsible user sets progress to 50%, **Then** the task displays 50% progress.
2. **Given** a parent task with 3 children at 25%, 50%, and 75%, **When** progress is viewed, **Then** the parent task shows 50% (average).
3. **Given** a project with 2 top-level tasks at 40% and 80%, **When** progress is viewed, **Then** the project shows 60% overall progress.
4. **Given** a parent task with children, **When** a user attempts to manually set the parent's progress, **Then** the system prevents manual override and shows a message that parent progress is auto-calculated.
5. **Given** a task with status "Completed", **When** progress is viewed, **Then** the task shows 100% progress regardless of manual entry.

---

### User Story 4 - View and Navigate the Task List (Priority: P2)

A project member opens a project and sees all tasks in a Microsoft Project-style list view with columns for task name, start date, end date, duration, responsible person, status, and progress. The list supports expand/collapse for hierarchy, sorting, and filtering.

**Why this priority**: The list view is the primary interface for interacting with project data. While tasks can exist without it, usability depends on a clean, scannable layout.

**Independent Test**: Can be tested by loading a project with 10+ tasks across 2 levels, verifying all columns display correctly, testing sort by status and responsible person, and applying a date range filter.

**Acceptance Scenarios**:

1. **Given** a project with tasks, **When** a user opens the project, **Then** the default view shows all top-level tasks with columns: Task Name, Start Date, End Date, Duration, Responsible By, Status, and % Progress.
2. **Given** the task list, **When** a user clicks the "Status" column header, **Then** tasks are sorted by status (with a toggle for ascending/descending).
3. **Given** the task list, **When** a user applies a "Responsible By" filter, **Then** only tasks assigned to the selected person are shown (including their parent chain for context).
4. **Given** the task list, **When** a user applies a date range filter, **Then** only tasks overlapping with the specified date range are shown.
5. **Given** a task with nested children, **When** displayed in the list, **Then** child tasks are indented proportionally to their depth level.

---

### User Story 5 - Edit Task Details (Priority: P2)

A user edits a task's details either inline in the list view (for quick edits like status changes) or via a detail panel (for full editing). Changes are validated and saved, with progress recalculated automatically when relevant fields change.

**Why this priority**: Editing is essential for day-to-day project management but depends on the list view and task structure being in place first.

**Independent Test**: Can be tested by clicking a task name to open the detail panel, changing the end date and status, saving, and verifying the duration recalculates and the list view reflects the updates.

**Acceptance Scenarios**:

1. **Given** a task in the list view, **When** a user clicks the status cell, **Then** a dropdown appears allowing inline status change.
2. **Given** a task in the list view, **When** a user clicks the task name, **Then** a detail panel opens showing all task attributes in an editable form.
3. **Given** the detail panel, **When** a user changes the end date, **Then** the duration is recalculated and displayed before saving.
4. **Given** a task being edited, **When** the user sets the end date before the start date, **Then** a validation error is shown and the save is prevented.

---

### User Story 6 - Manage Permissions and Ownership (Priority: P3)

The system enforces that only the project owner or authorized users can modify the project structure (add/remove/reorder tasks), while individual task owners can update the status and progress of their own assigned tasks.

**Why this priority**: Permission controls are important for enterprise use but the core functionality works without them. Security hardening can follow initial feature delivery.

**Independent Test**: Can be tested by logging in as a non-owner team member, verifying they can update their own task's status and progress, but cannot add new tasks or delete existing ones.

**Acceptance Scenarios**:

1. **Given** a user who is the project owner, **When** they access the project, **Then** they can add, edit, delete, and reorder any task.
2. **Given** a user who is assigned as responsible for a task but is not the project owner, **When** they access the project, **Then** they can only update status and progress on their assigned tasks.
3. **Given** a user with no role in the project, **When** they attempt to access the project, **Then** they can view the project in read-only mode (if they belong to the same tenant).
4. **Given** a task owner, **When** they attempt to delete a task or add a child task, **Then** the system prevents the action and shows an appropriate message.

---

### Edge Cases

- What happens when a parent task has no children? It behaves as a leaf task — progress can be set manually.
- What happens when all child tasks are deleted from a parent? The parent reverts to a leaf task with its progress reset to 0%.
- What happens when a task's date range falls outside the project's date range? The system displays a warning but allows it (tasks can exceed project boundaries).
- What happens when a project has no tasks? The project shows 0% progress.
- What happens when a deeply nested task (level 3+) is moved to the top level? Its children maintain their relative hierarchy, and progress recalculates up the new chain.
- How does the system handle 100+ tasks in a single project? The list uses virtual scrolling to render only visible rows, maintaining performance.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create a project with name, start date, end date, owner, and status.
- **FR-002**: System MUST automatically calculate project duration as the number of calendar days between start and end dates.
- **FR-003**: System MUST support project statuses: Draft, In Progress, On Hold, and Completed.
- **FR-004**: System MUST allow users to add tasks to a project with name, start date, end date, responsible person, status, and progress.
- **FR-005**: System MUST support hierarchical task relationships (parent-child) with a minimum of 3 levels of nesting depth.
- **FR-006**: System MUST automatically calculate task duration from start and end dates.
- **FR-007**: System MUST support task statuses: Not Started, In Progress, Blocked, and Completed.
- **FR-008**: System MUST allow manual progress entry (0-100%) on leaf tasks only.
- **FR-009**: System MUST automatically calculate parent task progress as the average of direct child task progress values.
- **FR-010**: System MUST automatically calculate project overall progress as the average of all top-level task progress values.
- **FR-011**: System MUST display tasks in an indented hierarchical list view with expand/collapse controls.
- **FR-012**: System MUST display the following columns in the task list: Task Name, Start Date, End Date, Duration, Responsible By, Status, and % Progress.
- **FR-013**: System MUST support sorting the task list by Status, Responsible By, and date columns.
- **FR-014**: System MUST support filtering the task list by Status, Responsible By, and Date Range.
- **FR-015**: System MUST allow inline editing of task status directly in the list view.
- **FR-016**: System MUST provide a detail panel for editing all task attributes.
- **FR-017**: System MUST enforce that only project owners can modify the project structure (add, delete, reorder tasks).
- **FR-018**: System MUST allow task owners to update status and progress on their assigned tasks.
- **FR-019**: System MUST validate that end dates are not before start dates for both projects and tasks.
- **FR-020**: System MUST automatically set progress to 100% when a task status is changed to "Completed".
- **FR-021**: System MUST support adding child tasks to any existing task via the list view context or detail panel.
- **FR-022**: System MUST persist expand/collapse state per user session so the view is maintained on navigation.
- **FR-023**: System MUST scope all project data to the user's tenant (company).

### Key Entities

- **Project**: Represents a managed initiative with a defined timeline. Contains a name, start date, end date, calculated duration, owner (user reference), status, and calculated overall progress. A project belongs to a single tenant and contains zero or more top-level tasks.
- **ProjectTask**: Represents a unit of work within a project. Contains a name, start date, end date, calculated duration, responsible person (user reference), status, progress percentage, and an optional reference to a parent task. A task belongs to exactly one project and can have zero or more child tasks.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a project and add a 3-level task hierarchy in under 5 minutes.
- **SC-002**: Project and parent task progress values are always mathematically consistent with their child task values (zero drift tolerance).
- **SC-003**: The task list view loads and renders 100+ tasks within 2 seconds on a standard desktop browser.
- **SC-004**: Users can identify the overall health of a project (status, progress, ownership) from the project list without drilling into individual tasks.
- **SC-005**: 90% of users can successfully create a task hierarchy and update progress without external guidance or documentation.
- **SC-006**: All project data is correctly isolated by tenant — no cross-tenant data leakage.
- **SC-007**: Task hierarchy expand/collapse interaction responds within 200 milliseconds.

## Assumptions

- **A-001**: Duration is calculated in calendar days (not business days), consistent with typical project management tools. Business day calculations can be added in a future phase.
- **A-002**: Progress calculation uses simple average (equal weight for all child tasks). Weighted average by duration or effort can be introduced later.
- **A-003**: The "Responsible By" field accepts any user within the same tenant. No external user assignment is supported.
- **A-004**: Task reordering within the same parent is supported via drag-and-drop or manual sort order. Cross-parent moves are supported but limited to same-project tasks.
- **A-005**: The existing tenant/company model in SaasFlow is used for multi-tenancy scoping. No new tenant model is introduced.
- **A-006**: Authentication and authorization leverage the existing JWT-based auth system in SaasFlow.
- **A-007**: The module is accessible from the main sidebar navigation under a "Projects" menu item.

## Out of Scope (Phase 1)

- Resource leveling and capacity planning
- Task dependency links (Finish-to-Start, Start-to-Start, Finish-to-Finish, Start-to-Finish)
- Cost tracking and budget management
- Critical path calculation and analysis
- Gantt chart or timeline visualization (data model supports future extension)
- File attachments on tasks
- Task comments or activity logs
- Email/push notifications for task changes
- Baseline/version comparison
- Import/export from MS Project or other tools
