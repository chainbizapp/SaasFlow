# Implementation Plan: Project Management Module

**Branch**: `017-project-management` | **Date**: 2026-02-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/017-project-management/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Add a hierarchical project and task tracking module similar to Microsoft Project, enabling structured work breakdown with automatic progress rollup. Backend uses .NET 10 with EF Core entities (Project, ProjectTask) and RESTful API controllers. Frontend uses Angular 21 standalone components with tree view UI, inline editing, and virtual scrolling for performance.

## Technical Context

**Language/Version**: .NET 10 (backend), TypeScript 5.x with Angular 21 (frontend)
**Primary Dependencies**: ASP.NET Core 10, EF Core 10, Npgsql (backend); Angular CDK Tree, RxJS, Tailwind CSS (frontend)
**Storage**: PostgreSQL 17 (existing instance via Docker on port 5433)
**Testing**: xUnit + FluentAssertions (backend), Vitest (frontend)
**Target Platform**: Web application (SPA frontend + REST API backend)
**Project Type**: Web (existing monolithic architecture with layered backend)
**Performance Goals**:
- Task list rendering: <2s for 100+ tasks
- Progress calculation: <200ms for hierarchy updates
- Tree expand/collapse: <200ms interaction response
**Constraints**:
- Must use existing CompanyId-based multi-tenancy (no TenantId refactor yet)
- Must integrate with existing JWT auth and User/Company entities
- Must follow existing layered architecture (Api → Core → Infrastructure)
- Must use existing AppDbContext (no separate DbContext)
**Scale/Scope**:
- Support 100+ tasks per project
- Support 3+ levels of task hierarchy
- Multi-tenant isolation via CompanyId
- Expected ~20 concurrent users per tenant

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Status**: ✅ PASSED (constitution.md is in template state — no active principles to validate against)

**Rationale**: The project does not have an active constitution file. The existing template has placeholders but no enforced principles. Proceeding with standard SaasFlow architectural patterns as documented in CLAUDE.md.

## Project Structure

### Documentation (this feature)

```text
specs/017-project-management/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   ├── projects-api.yaml           # OpenAPI spec for Projects endpoints
│   └── project-tasks-api.yaml      # OpenAPI spec for ProjectTasks endpoints
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── SaasFlow.Api/
│   │   └── Controllers/
│   │       ├── ProjectsController.cs           # CRUD + List projects for tenant
│   │       └── ProjectTasksController.cs       # CRUD + Hierarchy ops + Progress calc
│   ├── SaasFlow.Core/
│   │   ├── Entities/
│   │   │   └── ProjectManagement/
│   │   │       ├── Project.cs                  # Project entity with tenant scoping
│   │   │       └── ProjectTask.cs              # Hierarchical task entity with self-reference
│   │   ├── DTOs/
│   │   │   └── ProjectManagement/
│   │   │       ├── ProjectDto.cs
│   │   │       ├── CreateProjectDto.cs
│   │   │       ├── UpdateProjectDto.cs
│   │   │       ├── ProjectTaskDto.cs
│   │   │       ├── CreateProjectTaskDto.cs
│   │   │       └── UpdateProjectTaskDto.cs
│   │   └── Interfaces/
│   │       └── IProjectManagementService.cs    # Service contract for business logic
│   └── SaasFlow.Infrastructure/
│       ├── Services/
│       │   └── ProjectManagementService.cs     # Business logic + progress calculation
│       └── Data/
│           ├── AppDbContext.cs                 # Add DbSet<Project>, DbSet<ProjectTask>
│           └── Migrations/
│               └── YYYYMMDDHHmmss_AddProjectManagement.cs  # EF Core migration
└── tests/
    └── SaasFlow.Tests/                         # (if exists, add unit tests)

frontend/
├── src/
│   └── app/
│       ├── features/
│       │   └── projects/
│       │       ├── projects.routes.ts          # Lazy routes: /projects, /projects/:id
│       │       ├── components/
│       │       │   ├── project-list/
│       │       │   │   ├── project-list.component.ts
│       │       │   │   ├── project-list.component.html
│       │       │   │   └── project-list.component.scss
│       │       │   ├── project-detail/
│       │       │   │   ├── project-detail.component.ts
│       │       │   │   ├── project-detail.component.html
│       │       │   │   └── project-detail.component.scss
│       │       │   ├── task-tree/
│       │       │   │   ├── task-tree.component.ts           # Tree view with expand/collapse
│       │       │   │   ├── task-tree.component.html
│       │       │   │   └── task-tree.component.scss
│       │       │   ├── task-detail-panel/
│       │       │   │   ├── task-detail-panel.component.ts
│       │       │   │   ├── task-detail-panel.component.html
│       │       │   │   └── task-detail-panel.component.scss
│       │       │   └── create-project-dialog/
│       │       │       ├── create-project-dialog.component.ts
│       │       │       ├── create-project-dialog.component.html
│       │       │       └── create-project-dialog.component.scss
│       │       ├── services/
│       │       │   └── project.service.ts      # API client for projects and tasks
│       │       └── models/
│       │           ├── project.model.ts
│       │           └── project-task.model.ts
│       ├── core/
│       │   └── enums/
│       │       ├── project-status.enum.ts
│       │       └── task-status.enum.ts
│       └── layout/
│           └── sidebar/
│               └── sidebar.component.ts        # Add "Projects" menu item
└── tests/
    └── projects/                               # Vitest unit tests for components
```

**Structure Decision**: Following existing SaasFlow web application architecture:
- **Backend**: Layered architecture with Api (controllers) → Core (entities/DTOs/interfaces) → Infrastructure (services + EF Core)
- **Frontend**: Angular 21 standalone components organized by feature area
- **Namespace**: New `ProjectManagement` namespace under existing `SaasFlow.Core.Entities` and `SaasFlow.Infrastructure.Services`
- **Multi-tenancy**: Uses existing `CompanyId` column on entities (not refactored to TenantId yet)
- **Database**: Adds new tables `Projects` and `ProjectTasks` to existing PostgreSQL instance via EF Core migrations

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

N/A — No active constitution principles to violate.

---

## Phase 0: Outline & Research

### Research Tasks

The following unknowns from Technical Context require research:

1. **Angular CDK Tree vs Custom Tree Implementation**
   - Question: Should we use Angular CDK NestedTreeControl or build a custom hierarchical list?
   - Context: Need expand/collapse, virtual scrolling, and 3+ levels of nesting
   - Research focus: Performance with 100+ nodes, integration with virtual scroll

2. **EF Core Self-Referencing Navigation Best Practices**
   - Question: What is the recommended pattern for `ProjectTask.ParentTaskId` → `ProjectTask.ParentTask` navigation?
   - Context: Need to support 3+ levels of hierarchy, eager loading children, and efficient progress aggregation
   - Research focus: Fluent API configuration, query patterns, N+1 prevention

3. **Progress Calculation Strategy**
   - Question: Should progress be calculated on-demand (computed property) or cached in DB column?
   - Context: Automatic rollup from leaf to root, must stay consistent, performance critical
   - Research focus: Trade-offs, eventual consistency, trigger-based vs application-based recalc

4. **Virtual Scrolling for Hierarchical Data**
   - Question: How to implement virtual scrolling with variable-height tree nodes (expanded/collapsed)?
   - Context: Angular CDK Virtual Scroll + nested tree structure
   - Research focus: CDK compatibility, performance benchmarks, fallback strategies

5. **Inline Editing in Tree View**
   - Question: Best pattern for inline editing cells while maintaining tree structure stability?
   - Context: Need to edit status/progress without breaking expand/collapse state
   - Research focus: Angular reactive forms, local state management, optimistic updates

### Research Output

All findings will be consolidated in `research.md` with:
- **Decision**: Final choice made
- **Rationale**: Why this option was selected
- **Alternatives Considered**: What else was evaluated and why rejected

---

## Phase 1: Design & Contracts

**Prerequisites**: `research.md` complete

### Data Model Design

Generate `data-model.md` covering:

**Entities**:
- **Project**: Id, CompanyId, Name, Description?, OwnerId (FK to User), StartDate, EndDate, Duration (computed), Status (enum), OverallProgress (computed or cached?), CreatedAt, UpdatedAt
- **ProjectTask**: Id, ProjectId (FK), ParentTaskId? (FK to self), Name, Description?, StartDate, EndDate, Duration (computed), ResponsibleUserId (FK to User), Status (enum), Progress (0-100), Order (for sibling sorting), CreatedAt, UpdatedAt

**Relationships**:
- Project 1:N ProjectTask (via ProjectId)
- ProjectTask 1:N ProjectTask (via ParentTaskId — self-reference for hierarchy)
- Project N:1 Company (via CompanyId — multi-tenancy)
- ProjectTask N:1 User (via ResponsibleUserId)
- Project N:1 User (via OwnerId)

**Validation Rules**:
- EndDate >= StartDate (both Project and ProjectTask)
- Progress 0-100 (int)
- Status enums: Project (Draft, InProgress, OnHold, Completed), Task (NotStarted, InProgress, Blocked, Completed)
- CompanyId required (tenant scoping)
- OwnerId and ResponsibleUserId must exist in same Company

**State Transitions**:
- Task status → Completed: Progress auto-set to 100
- Parent task progress: Computed as avg(children.Progress)
- Project overall progress: Computed as avg(topLevelTasks.Progress)

### API Contracts

Generate OpenAPI/Swagger YAML for:

**ProjectsController**:
- `GET /api/projects` — List all projects for current user's company (with filtering/sorting)
- `GET /api/projects/{id}` — Get single project with computed progress
- `POST /api/projects` — Create new project (returns created entity with Id)
- `PUT /api/projects/{id}` — Update project (recalculates duration)
- `DELETE /api/projects/{id}` — Delete project (cascades to tasks)

**ProjectTasksController**:
- `GET /api/projects/{projectId}/tasks` — Get all tasks for a project (flat or tree format?)
- `GET /api/projects/{projectId}/tasks/tree` — Get hierarchical task tree with computed progress
- `GET /api/tasks/{id}` — Get single task
- `POST /api/projects/{projectId}/tasks` — Create new task (top-level or child via ParentTaskId in body)
- `PUT /api/tasks/{id}` — Update task (recalculates duration and progress cascade)
- `DELETE /api/tasks/{id}` — Delete task (cascades to children)
- `PATCH /api/tasks/{id}/progress` — Quick update progress only (triggers recalc)

Output files:
- `contracts/projects-api.yaml`
- `contracts/project-tasks-api.yaml`

### Quickstart Guide

Generate `quickstart.md` with:
- **Setup**: How to run migrations, start dev environment
- **API Examples**: cURL commands for create project → add tasks → update progress
- **Frontend Dev**: How to navigate to /projects, test tree interaction
- **Testing**: How to run backend unit tests, frontend component tests

### Agent Context Update

Run `.specify/scripts/bash/update-agent-context.sh claude` to:
- Add technology entries: "Angular CDK Tree", "EF Core Self-Referencing Navigation", "PostgreSQL hierarchical queries"
- Preserve manual context between markers
- Update only the Claude-specific agent file

---

## Phase 2: Task Generation

**NOT executed by /speckit.plan** — This is handled by the separate `/speckit.tasks` command.

The tasks.md file will be generated after plan approval and will include:
- Backend: Entity creation, DbContext updates, migration, service implementation, controller implementation
- Frontend: Component scaffolding, service creation, routing setup, UI implementation
- Testing: Unit tests, integration tests, E2E scenarios
- Documentation: API docs, user guide

---

## Key Rules

- Use absolute paths for all file operations
- ERROR on gate failures or unresolved clarifications
- All new entities use `CompanyId` for multi-tenancy (not TenantId)
- Follow existing SaasFlow patterns: Controller → Service (interface) → EF Core → PostgreSQL
- Frontend uses standalone components, lazy routes, reactive forms
- All user-facing strings use `@ngx-translate` (en/th locales)
- Preserve existing codebase conventions (nullable reference types, implicit usings, async/await)

---

## Next Steps

1. **Execute Phase 0**: Run research tasks to resolve all NEEDS CLARIFICATION items
2. **Generate research.md**: Consolidate findings with decisions and rationale
3. **Execute Phase 1**: Generate data-model.md, contracts/, quickstart.md
4. **Update agent context**: Run update-agent-context.sh script
5. **Re-evaluate Constitution Check**: Verify no violations introduced by design decisions
6. **Report completion**: Output branch, plan path, and artifact locations

After plan approval, proceed to `/speckit.tasks` for task generation.
