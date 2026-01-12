# Implementation Plan: User Authentication & Multi-Tenant Company System

**Branch**: `003-user-auth-company` | **Date**: 2026-01-12 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `/specs/003-user-auth-company/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

This feature implements a complete multi-tenant authentication system for LeaveFlow, enabling companies to self-register, invite team members, and maintain complete data isolation. The system uses email-based authentication with JWT tokens, company-scoped invitation links that expire after 7 days, and automatic user-to-company association. The implementation extends the existing .NET 10 backend with new entities (Company, Invitation) and creates corresponding Angular pages for registration and login.

## Technical Context

**Language/Version**: .NET 10 (C#) / Angular (Latest Stable) / TypeScript 5.x  
**Primary Dependencies**: 
- Backend: Entity Framework Core, Npgsql, Microsoft.AspNetCore.Authentication.JwtBearer, BCrypt.Net-Next (password hashing)
- Frontend: Angular Router, Angular Forms (Reactive), Angular HttpClient  
**Storage**: PostgreSQL 17 (existing)  
**Testing**: xUnit (.NET), Jasmine/Karma (Angular)  
**Target Platform**: Web application (cross-platform browsers, responsive design)  
**Project Type**: Web (frontend + backend)  
**Performance Goals**: 
- Login response < 500ms
- Registration flow < 1s
- Support 100 concurrent authentication requests  
**Constraints**: 
- JWT tokens expire after 8 hours (session management)
- Invitation links expire after 7 days
- Email uniqueness enforced at database level  
**Scale/Scope**: 
- Support up to 1000 companies
- No limit on users per company
- ~8 new API endpoints
- ~4 new frontend pages/components

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### ✅ Principle I: User-Centric Design
- **Compliance**: Login and registration pages will use modern, polished UI with smooth animations
- **Implementation**: Leveraging existing Angular component patterns, adding form validation feedback with visual indicators
- **Aesthetic Requirements**: Professional color scheme, responsive layout, loading states with spinners

### ✅ Principle II: Modern Technology Stack
- **Frontend**: Angular (existing stack) - no violations
- **Backend**: .NET 10 (existing stack) - no violations
- **Database**: PostgreSQL (existing stack) - no violations
- **Decision**: All requirements align with constitution

### ✅ Principle III: Clean Architecture
- **Compliance**: 
  - New entities in `LeaveFlow.Core/Entities`
  - Authentication logic in `LeaveFlow.Infrastructure/Auth`
  - API controllers in `LeaveFlow.Api/Controllers`
  - Frontend services in `frontend/src/app/core/services`
- **Dependency Rule**: Maintained (Core ← Infrastructure ← API)

### ✅ Principle IV: Automation & Quality
- **Testing Plan**: 
  - Unit tests for password hashing service
  - Integration tests for invitation link generation and validation
  - E2E tests for registration and login flows
- **Linting**: Will pass existing ESLint/dotnet format rules
- **Zero Warnings**: Committed to clean build

### ✅ Principle V: Security & Privacy
- **Password Storage**: BCrypt hashing (industry standard, configurable work factor)
- **JWT Security**: Signed tokens with secret key, 8-hour expiration
- **Data Isolation**: Company context enforced in all queries via user session
- **Input Validation**: Email format validation, password complexity requirements, XSS protection
- **Invitation Security**: Secure random tokens (GUID), expiration enforcement

**Overall Status**: ✅ **FULLY COMPLIANT** - No violations, no justifications needed

## Project Structure

### Documentation (this feature)

```text
specs/003-user-auth-company/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (password hashing, invitation patterns)
├── data-model.md        # Phase 1 output (Company, Invitation, User updates)
├── quickstart.md        # Phase 1 output (how to register & login)
├── contracts/           # Phase 1 output (API specifications)
│   └── openapi.yaml     # Authentication and company management endpoints
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── LeaveFlow.Core/
│   │   ├── Entities/
│   │   │   ├── DomainEntities.cs      # [EXTEND] Add Company, update User
│   │   │   └── Invitation.cs          # [NEW] Invitation entity
│   │   └── DTOs/
│   │       ├── AuthDtos.cs             # [EXTEND] Add RegisterDto, CompanyDto
│   │       └── InvitationDtos.cs       # [NEW] Invitation DTOs
│   ├── LeaveFlow.Infrastructure/
│   │   ├── Auth/
│   │   │   ├── AuthService.cs          # [EXTEND] Add registration, real authentication
│   │   │   ├── PasswordHasher.cs       # [NEW] BCrypt password hashing
│   │   │   └── JwtService.cs           # [NEW] JWT token generation/validation
│   │   ├── Services/
│   │   │   └── InvitationService.cs    # [NEW] Invitation link management
│   │   └── Data/
│   │       ├── AppDbContext.cs         # [EXTEND] Add Company, Invitation DbSets
│   │       └── Migrations/             # [NEW] Migration for auth schema
│   └── LeaveFlow.Api/
│       ├── Controllers/
│       │   ├── AuthController.cs       # [EXTEND] Add register, real login
│       │   └── InvitationsController.cs # [NEW] Invitation management
│       ├── Program.cs                  # [EXTEND] Add auth middleware order
│       └── appsettings.Development.json # [EXTEND] Add JWT config, bcrypt config

frontend/
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── services/
│   │   │   │   ├── auth.service.ts     # [NEW] Authentication service
│   │   │   │   └── invitation.service.ts # [NEW] Invitation service
│   │   │   ├── guards/
│   │   │   │   └── auth.guard.ts       # [NEW] Route protection
│   │   │   └── interceptors/
│   │   │       └── jwt.interceptor.ts  # [NEW] Attach JWT to requests
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── login/
│   │   │   │   │   ├── login.component.ts
│   │   │   │   │   └── login.component.html
│   │   │   │   ├── register/
│   │   │   │   │   ├── register.component.ts
│   │   │   │   │   └── register.component.html
│   │   │   │   └── invite-signup/
│   │   │   │       ├── invite-signup.component.ts
│   │   │   │       └── invite-signup.component.html
│   │   │   └── dashboard/
│   │   │       └── [EXTEND] Update to show company admin features
│   │   └── app.routes.ts               # [EXTEND] Add auth routes, guards
│   └── environments/
│       └── environment.ts              # [EXTEND] JWT config
```

**Structure Decision**: Web application structure (Option 2) selected. Extends existing `backend/` and `frontend/` directories with new authentication and company management modules. Follows Clean Architecture with clear separation: Core (entities/DTOs) ← Infrastructure (services/data) ← API (controllers).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

*No violations - this section is not applicable.*

---

## Phase 0: Research (To Be Generated)

This section will be populated with `research.md` covering:
- Password hashing best practices (BCrypt work factor, migration from mock auth)
- JWT token structure and claims design
- Invitation link security patterns (token generation, expiration enforcement)
- Multi-tenancy data isolation strategies (query filters, session context)
- Angular route guards and interceptor patterns

## Phase 1: Design Artifacts (To Be Generated)

This section will reference the following artifacts:
- **data-model.md**: Company, Invitation, User (with CompanyId) entity specifications
- **contracts/openapi.yaml**: API contracts for authentication and invitation endpoints
- **quickstart.md**: Developer guide for testing registration and login locally

## Phase 2: Task Breakdown (Generated by `/speckit.tasks`)

Task generation is NOT part of `/speckit.plan`. Run `/speckit.tasks` separately to create the implementation task list.
