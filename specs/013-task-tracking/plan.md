# Implementation Plan: Task Tracking & Kanban

**Branch**: `013-task-tracking` | **Date**: 2026-01-27 | **Spec**: [Link](./spec.md)
**Input**: Feature specification from `specs/013-task-tracking/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement a full Kanban-based Task Tracking module focused on outcome-based work. The feature includes a Drag-and-Drop Kanban board (Angular CDK), strict "Definition of Done" enforcement, evidence attachment (file/link), and async daily updates.

## Technical Context

**Language/Version**: .NET 10 (C#), Angular 18+  
**Primary Dependencies**: Entity Framework Core, Npgsql, Serilog, Angular CDK (DragDrop)  
**Storage**: PostgreSQL (Data), Local Filesystem (Evidence)  
**Testing**: Playwright
**Target Platform**: Web (SaaS)  
**Project Type**: Web Application  
**Performance Goals**: <200ms API response, instant drag-drop UI updates  
**Constraints**: Tenant isolation enforced on all queries  
**Scale/Scope**: ~5 new Tables, ~10 API Endpoints, ~5 Frontend Components  

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **User-Centric Design**: Uses Angular CDK for smooth drag-and-drop interactions.
- [x] **Modern Technology Stack**: .NET 10, Angular 18+, PostgreSQL confirmed.
- [x] **Clean Architecture**: Follows Domain-Centric structure (Core/Infrastructure/Api).
- [x] **Automation & Quality**: Unit tests will be included for Domain logic.
- [x] **Security & Privacy**: Tenant ID enforcement and Role-based access control (Manager only moves).

## Project Structure

### Documentation (this feature)

```text
specs/013-task-tracking/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output
```

### Source Code (repository root)

```text
backend/src/SaasFlow.Core/
├── Entities/TaskTracking/   # TaskItem, TaskBoard, TaskColumn, etc.
└── Interfaces/              # ITaskService, ITaskEvidenceService

backend/src/SaasFlow.Infrastructure/
├── Data/Configurations/TaskTracking/ # EF Core Configs
└── Services/
    └── TaskTracking/        # TaskService, TaskEvidenceService

backend/src/SaasFlow.Api/
├── Controllers/
│   └── TaskTracking/        # TasksController, KanbanController
└── Dtos/TaskTracking/       # CreateTaskDto, MoveTaskDto

frontend/src/app/features/
└── tasks/
    ├── components/
    │   ├── board/
    │   ├── task-card/
    │   └── task-modal/
    ├── services/
    │   └── task.service.ts
    └── models/
        └── task.model.ts
```

**Structure Decision**: Adhere to the existing Modular Monolith definitions, creating a dedicated `TaskTracking` sub-folder in each layer to keep the feature cohesive while respecting the layer boundaries.
