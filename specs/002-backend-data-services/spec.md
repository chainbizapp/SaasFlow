# Feature Specification: Backend Data Services

**Feature Branch**: `002-backend-data-services`  
**Created**: 2026-01-12
**Status**: Draft  
**Input**: User description: "IMplement Back-end .net with EF and implement database"

## Clarifications

### Session 2026-01-12
- Q: Database Provider? → A: PostgreSQL (Docker).
- Q: Authentication? → A: JWT Skeleton (Fake Login + Validation).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Backend Infrastructure Setup (Priority: P1)

As a developer, I want to have a .NET Web API project with Entity Framework Core configured so that I can start building persistent features.

**Why this priority**: This is the foundation for all backend logic.

**Independent Test**: Can be tested by running the application and verifying the Swagger UI loads and the database is created (via migrations).

**Acceptance Scenarios**:

1. **Given** no backend exists, **When** I run the new project, **Then** a .NET Web API service starts.
2. **Given** the service is running, **When** I access the Open API documentation (Swagger), **Then** I see the service interface.
3. **Given** the project is configured, **When** I run migrations, **Then** a database is created with the correct schema.

### User Story 2 - Leave Balances API (Priority: P1)

As a frontend application, I want to retrieve user leave balances from the backend so that I can display the dashboard cards.

**Why this priority**: Required for the main "Dashboard Overview" feature.

**Independent Test**: Call `GET /api/leave-balances` and verify JSON response matches the expected schema and contains seeded data.

**Acceptance Scenarios**:

1. **Given** the database is seeded, **When** I request `GET /api/leave-balances`, **Then** I receive a list of balances (Sick, Vacation, Personal) for the current user.
2. **Given** the data matches the mock data requirements, **When** the frontend consumes this (future), **Then** it should display 8 Sick, 12 Vacation, and 3 Personal days available.

### User Story 3 - Leave Requests API (Priority: P1)

As a frontend application, I want to read and write leave requests so that the "Recent Requests" list and "New Request" form work with real data.

**Why this priority**: Core functionality of the dashboard.

**Independent Test**: Post a new request, then retrieve the list to see it appear.

**Acceptance Scenarios**:

1. **Given** a valid request payload (Date, Type, Reason, HalfDay info), **When** I `POST /api/leave-requests`, **Then** the system saves it to the database and returns a 201 Created status.
2. **Given** saved requests exist, **When** I `GET /api/leave-requests`, **Then** I receive a history of requests including the one I just created.
3. **Given** a half-day request is submitted, **When** I retrieve it, **Then** the `isHalfDay` flag and `halfDaySession` are correctly returned.

---

### Edge Cases

- **Database Connection Failure**: System should log the error and return a 503 or 500 status code with a safe message, not the stack trace.
- **Invalid Data Submission**: Posting a request with End Date before Start Date should return 400 Bad Request.
- **Half Day Logic**: Selecting "Half Day" but providing a conflicting session or multi-day range should be validated (backend logic should align with frontend rules).
- **Concurrency**: Two users updating the same record (low risk for MVP, but good to note).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST be built using .NET (Latest LTS or Standard) and Entity Framework Core.
- **FR-002**: System MUST persist data to a relational database using **PostgreSQL** accessed via EF Core.
- **FR-003**: System MUST expose a RESTful API with Open API (Swagger) documentation available at a known URL (e.g., `/swagger`).
- **FR-004**: System MUST seed initial demo data for Users, Leave Balances, and Leave Requests (matching the mock data from Feature 001).
- **FR-005**: API MUST provide an endpoint `GET /api/leave-balances` returning current balance summaries for the identified user.
- **FR-006**: API MUST provide an endpoint `GET /api/leave-requests` returning request history for the identified user.
- **FR-007**: API MUST provide an endpoint `POST /api/leave-requests` to submit new requests.
- **FR-008**: The Data Model MUST support "Half Day" requests (boolean flag and AM/PM session) as defined in the frontend design.
- **FR-009**: System MUST support JWT Authentication using a standard Bearer token scheme.
- **FR-010**: System MUST provide a `POST /api/auth/login` endpoint that accepts any valid username (mock password) and returns a valid JWT signed with a clear-text dev key.

### Key Entities

- **User**: 
  - Represents the system user (Employee).
  - Attributes: Id (Key, UUID/Int), Username, FullName, JobTitle.
- **LeaveType**: 
  - Enumeration or Lookup table.
  - Values: Sick, Vacation, Personal.
- **LeaveBalance**: 
  - Represents the allowed and used leave for a user.
  - Attributes: Id, UserId (FK), LeaveType, TotalDays (Allocated), UsedDays.
- **LeaveRequest**: 
  - Represents a transaction asking for leave.
  - Attributes: Id, UserId (FK), StartDate, EndDate, LeaveType, Reason, Status (Pending/Approved/Rejected), IsHalfDay (Boolean), HalfDaySession (AM/PM/Null).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Backend service builds and runs without errors.
- **SC-002**: Database migrations apply successfully and create the schema matching Key Entities.
- **SC-003**: All 3 key API endpoints (Get Balances, Get Requests, Post Request) return 200/201 responses with valid JSON data when tested via Curl or Swagger.
- **SC-004**: Data persists across application restarts (verifiable by restarting app and querying data).

## Assumptions

- We are targeting a single-tenant or simple multi-user scenario (User ID can be hardcoded or passed via header for simplicity in this MVP phase).
- The local development environment has the necessary .NET SDK installed.
- The database can be a local file (SQLite) or container (SQL Server) to minimize setup friction for "implement database".
