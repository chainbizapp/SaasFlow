# Task List: Backend Data Services

**Feature**: `002-backend-data-services`  
**Status**: Pending

## Phase 1: Setup
> **Goal**: Initialize the .NET solution, projects, and Docker infrastructure.

- [x] T001 Create .NET Solution `LeaveFlow.sln` in `backend/`
- [x] T002 Create class library project `LeaveFlow.Core` in `backend/src/LeaveFlow.Core`
- [x] T003 Create class library project `LeaveFlow.Infrastructure` in `backend/src/LeaveFlow.Infrastructure`
- [x] T004 Create Web API project `LeaveFlow.Api` in `backend/src/LeaveFlow.Api`
- [x] T005 Add project dependencies (Api -> Infra -> Core)
- [x] T006 Install NuGet packages (EF Core, Npgsql, JWT) to `Infrastructure` and `Api`
- [x] T007 Create `docker-compose.yml` for PostgreSQL in `backend/`

## Phase 2: Foundational (Blocking)
> **Goal**: Establish the Database Context, Migrations, and Basic Auth.

- [x] T008 Define `User`, `LeaveType`, `LeaveBalance`, `LeaveRequest` entities in `LeaveFlow.Core/Entities/`
- [x] T009 Implement `AppDbContext` in `LeaveFlow.Infrastructure/Data/AppDbContext.cs`
- [x] T010 Configure EF Core connection in `LeaveFlow.Api/Program.cs` and `appsettings.Development.json`
- [x] T011 Create and apply Initial Migration to create database schema
- [x] T012 Implement `DbSeeder` to populate initial demo data (Users, Balances, Requests)
- [x] T013 Implement `AuthService` in `LeaveFlow.Infrastructure/Auth/AuthService.cs` (Hardcoded Mock Login)
- [x] T014 [US1] Create `AuthController` with Login endpoint in `LeaveFlow.Api/Controllers/AuthController.cs`

## Phase 3: User Story 2 - Leave Balances API
> **Goal**: Expose leave balances for the dashboard.

- [x] T015 [US2] Create `LeaveBalanceDto` in `LeaveFlow.Core/DTOs/`
- [x] T016 [US2] Implement `LeaveBalanceRepository` interface and implementation
- [x] T017 [US2] Create `LeaveBalancesController` with GET endpoint in `LeaveFlow.Api/Controllers/`
- [x] T018 [US2] Register services and verify GET `/api/leave-balances`

## Phase 4: User Story 3 - Leave Requests API
> **Goal**: CRUD for leave requests.

- [x] T019 [US3] Create `LeaveRequestDto` and `CreateLeaveRequestDto` in `LeaveFlow.Core/DTOs/`
- [x] T020 [US3] Implement `LeaveRequestRepository` interface and implementation
- [x] T021 [US3] Create `LeaveRequestsController` with GET endpoint (History)
- [x] T022 [US3] Implement POST endpoint for new requests (with Half Day logic handling)
- [x] T023 [US3] Add validation for simple rules (StartDate < EndDate)
- [x] T024 [US3] Verify POST and GET `/api/leave-requests` with Swagger

## Final Phase: Polish
> **Goal**: Final checks and documentation.

- [ ] T025 Ensure Swagger UI is properly configured with JWT support
- [ ] T026 Update README/Quickstart with final running instructions
- [ ] T027 Verify strictly that "Half Day" and "AM/PM" logic persists correctly

## Dependencies

1. **Setup** (T001-T007) MUST complete first.
2. **Foundational** (T008-T014) MUST complete second.
3. **Leave Balances** (US2) and **Leave Requests** (US3) can be done in parallel after Foundational.

## Implementation Strategy

We will build the Core domain first (Entities) to drive the database schema. Then we will plug in the Infrastructure (EF Core) and finally expose everything via the API controllers. The Auth piece is critical early on to ensure we have a "current user" context for the balance/request queries.
