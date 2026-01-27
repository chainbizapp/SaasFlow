# Phase 0: Research & Key Decisions

**Feature**: Task Tracking & Kanban Module
**Date**: 2026-01-27

## Technical Context & Unknowns

| Topic           | Status       | Decision/Finding                                                                                                                       |
| --------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend Kanban | **Resolved** | Use `@angular/cdk/drag-drop` (already installed v21.1.1).                                                                              |
| File Storage    | **Resolved** | No shared file service found. Implement `ITaskEvidenceService` to handle local file storage (`wwwroot/evidence/{companyId}/`) for MVP. |
| Architecture    | **Resolved** | Adhere to existing Clean Architecture: `Core` (Entities/Interfaces) -> `Infrastructure` (Services/EF) -> `Api` (Controllers).          |
| Multitenancy    | **Resolved** | All entities must include `CompanyId`. Services must filter by `CompanyId` from `CurrentUserService`.                                  |
| Validation      | **Resolved** | Use `FluentValidation` (if present) or standard DataAnnotations + Service-level validation for Business Rules (e.g. WIP limits).       |
| API Style       | **Resolved** | RESTful Controllers.                                                                                                                   |

## Technology Selection

### 1. Kanban Interactions
**Decision**: Angular CDK Drag & Drop.
**Rationale**: Native to Angular, lightweight, already present in `package.json`. No need for heavy 3rd party lib.

### 2. Evidence Storage
**Decision**: Local filesystem storage with metadata in DB.
**Rationale**: Keeps MVP simple. Store files in confined directory.
**Alternatives**: S3/Blob Storage (Overkill for MVP), Database BLOB (Bad performance).

### 3. Database Schema
**Decision**:
- `Tasks` (Base entity)
- `TaskBoard` (Optional grouping, or just imply "Main Board") -> *Decision: Single board per team/company for MVP simplicity, or just filter by implicit "Board". Spec says "Board" is an entity. We will create `TaskBoard` entity.*
- `TaskColumns` -> *Decision: Configurable per Board, but seeded with defaults.*
- `TaskEvidence`
- `TaskActivityLog`

## Architecture Strategy

### Modular Structure
- **Core**: `Entities/TaskTracking/*`
- **Infrastructure**: `Services/TaskTracking/*`
- **API**: `Controllers/TaskTracking/*`

### Integration Points
- **Auth**: `ICurrentUserService` to get Current User.
- **Organization**: `CompanyId` for tenancy.
