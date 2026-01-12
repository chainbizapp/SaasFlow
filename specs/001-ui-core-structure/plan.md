# Implementation Plan: UI Core Structure & Dashboard

**Branch**: `001-ui-core-structure` | **Date**: 2026-01-12 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-ui-core-structure/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Implement the core UI structure (Sidebar, Dashboard) and mock data services for LeaveFlow. Ensure the architecture supports future Multi-App expansion, Multi-tenancy, and secure JWT authentication.

## Technical Context

**Language/Version**: Angular (Latest), .NET 10 (Future Backend), TypeScript 5.x
**Primary Dependencies**: Tailwind CSS (Vanilla), No external component libraries.
**Storage**: PostgreSQL (Future), Mock Data (Current).
**Testing**: Jasmine/Karma (Standard Angular).
**Target Platform**: Web (Desktop/Mobile).
**Project Type**: Web Application (Monorepo readiness for Multi-App).
**Performance Goals**: Dashboard load < 100ms.
**Constraints**: 
- Minimal libraries (Vanilla Tailwind).
- JWT via HttpOnly Cookies + Refresh Token pattern.
- Strict data isolation per Company (Multi-tenancy).

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **User-Centric Design**: Focus on "Wow" factor and responsiveness.
- [x] **Modern Tech Stack**: Angular, .NET 10, Tailwind specified.
- [x] **Clean Architecture**: Will enforce separation of concerns in Angular (Features/UI/Data).
- [x] **Security**: Planned Secure Auth (HttpOnly Cookies).

## Project Structure

### Documentation (this feature)

```text
specs/001-ui-core-structure/
├── plan.md              # This file
├── research.md          # Multi-App strategy, Auth pattern
├── data-model.md        # User/Company schema
├── quickstart.md        # Setup guide
├── contracts/           # API definitions
└── tasks.md             # Implementation tasks
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   ├── core/           # Singleton services, Interceptors (Auth), Guards
│   │   ├── shared/         # Reusable UI components (Vanilla Tailwind)
│   │   ├── features/       # Dashboard, LeaveRequest (Lazy loaded)
│   │   ├── layout/         # Sidebar, Header, MainLayout
│   │   └── app.routes.ts   # Routing config
│   ├── assets/
│   └── environments/
```

**Structure Decision**: Angular CLI standard structure, organized by Feature Modules to support future "Multi-App" via lazy loading or Nx workspaces if scale demands.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Multi-App Readiness | User Request | Standard monolithic app limits future scaling defined in prompt |
