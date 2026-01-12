# Implementation Plan: Backend Data Services

**Branch**: `002-backend-data-services` | **Date**: 2026-01-12 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-backend-data-services/spec.md`

## Summary

Implement a .NET 10 Web API using Clean Architecture principles. The system will use Entity Framework Core with a containerized PostgreSQL database. Authentication will be handled via a simplified JWT implementation ("Skeleton Auth") to unblock frontend development. API endpoints will serve Leave Balances and Requests, strictly matching the frontend's mock data requirements.

## Technical Context

**Language/Version**: .NET 10 (C#)
**Primary Dependencies**: Entity Framework Core, Npgsql (PostgreSQL), Swashbuckle (OpenAPI)
**Storage**: PostgreSQL 17 (Docker)
**Testing**: xUnit, Moq
**Target Platform**: Linux (Containerized)
**Project Type**: Web API (Backend)
**Performance Goals**: <100ms response time for standard queries
**Constraints**: Must run locally without IIS/Windows dependencies
**Scale/Scope**: ~3 core entities, <10 endpoints

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **User-Centric**: N/A (Backend focus, but enables fast UI)
- [x] **Modern Stack**: Validated .NET 10 + PostgreSQL usage.
- [x] **Clean Architecture**: Plan adheres to Core/Infra/Api separation.
- [x] **Automation**: CI-ready via standard dotnet CLI tools.
- [x] **Security**: Data protection via EF Core, Auth via JWT.

## Project Structure

### Documentation (this feature)

```text
specs/002-backend-data-services/
├── plan.md              # This file
├── research.md          # Technical decisions & commands
├── data-model.md        # DB Schema & Entity definitions
├── quickstart.md        # How to run the backend components
├── contracts/           # OpenAPI specifications
└── tasks.md             # To be generated
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── LeaveFlow.Api/            # Entry point, Controllers
│   ├── LeaveFlow.Core/           # Domain Entities, Interfaces
│   └── LeaveFlow.Infrastructure/ # EF Core, Repositories
└── tests/
    ├── LeaveFlow.UnitTests/
    └── LeaveFlow.IntegrationTests/
```

**Structure Decision**: Clean Architecture with 3-layer separation. `Api` depends on `Core` and `Infrastructure`. `Infrastructure` depends on `Core`. `Core` has NO dependencies.

## Complexity Tracking

*No strict violations found requiring justification.*
