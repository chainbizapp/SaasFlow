---
description: "Task list for Backend Serilog Integration"
---

# Tasks: Backend Serilog Integration

**Input**: Design documents from `/specs/009-backend-serilog/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md

**Tests**: Tests are NOT explicitly requested but verification steps are included using the application itself.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Backend**: `backend/src/LeaveFlow.Api/`, `backend/src/LeaveFlow.Infrastructure/`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Install Serilog NuGet packages in backend/src/LeaveFlow.Api/LeaveFlow.Api.csproj

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 Configure Serilog settings in backend/src/LeaveFlow.Api/appsettings.json
- [x] T003 Configure Serilog settings in backend/src/LeaveFlow.Api/appsettings.Development.json
- [x] T004 Modify Program.cs to initialize Serilog bootstrap logger and host configuration in backend/src/LeaveFlow.Api/Program.cs

**Checkpoint**: Foundation ready - Logging infrastructure is configured and initialized.

---

## Phase 3: User Story 1 - Developer Console Observability (Priority: P1) 🎯 MVP

**Goal**: Enable structured console logging for immediate developer feedback.

**Independent Test**: Verify console output shows structured logs during startup.

### Implementation for User Story 1

- [x] T005 [P] [US1] Ensure Console sink is configured in appsettings (covered by T002/T003 but verify) in backend/src/LeaveFlow.Api/appsettings.json
- [x] T006 [US1] Add middleware for request logging in backend/src/LeaveFlow.Api/Program.cs (Part of US3 but foundational logic often added here, effectively enables console observability of requests too)

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently via `dotnet run`.

---

## Phase 4: User Story 2 - Persistent File Logging (Priority: P2)

**Goal**: Enable daily rolling file logs for auditing.

**Independent Test**: Check `logs/` directory for created files.

### Implementation for User Story 2

- [x] T007 [P] [US2] Ensure File sink is configured with rolling interval in appsettings in backend/src/LeaveFlow.Api/appsettings.json
- [x] T008 [US2] Verify log directory creation and write permissions (Implicitly handled by library, but verifying config is key)

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently.

---

## Phase 5: User Story 3 - HTTP Request Logging (Priority: P3)

**Goal**: Streamline HTTP request logging to single events.

**Independent Test**: Hit API endpoints and check logs for summary events.

### Implementation for User Story 3

- [x] T009 [US3] Configure RequestLogging options (Enrich diagnostic context if needed) in backend/src/LeaveFlow.Api/Program.cs
- [x] T010 [US3] Remove default Microsoft.AspNetCore.Hosting/Mvc logs from output via config overrides in backend/src/LeaveFlow.Api/appsettings.json

**Checkpoint**: All user stories should now be independently functional.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T011 [P] Update backend/Gemini.md context file with new logging stack info
- [x] T012 Add .gitignore entry for logs/ directory
- [x] T013 Verify PII is not logged (Review request logging helper if custom one added)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies.
- **Foundational (Phase 2)**: Depends on T001.
- **User Stories (Phase 3+)**: Depend on Foundational phase.
  - US1, US2, US3 share the same code changes in `Program.cs` and `appsettings.json` largely, but can be verified incrementally.
  - T006 (Middleware) technically covers US3's core requirement but is often done in bootstrapping. Segregated here for clarity.

### User Story Dependencies

- **User Story 1 (Console)**: Depends on Foundational.
- **User Story 2 (File)**: Depends on Foundational.
- **User Story 3 (HTTP)**: Depends on Middleware configuration (T006).

### Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (Install)
2. Complete Phase 2: Foundational (Config + Program.cs init)
3. Validate Console Output (US1) -> MVP

### Incremental Delivery

1. Foundation + Console (US1)
2. Enable File Config (US2)
3. Tune Request Logging (US3)
