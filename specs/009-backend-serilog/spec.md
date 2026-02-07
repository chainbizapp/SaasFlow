# Feature Specification: Backend Serilog Integration

**Feature Branch**: `009-backend-serilog`  
**Created**: 2026-01-19
**Status**: Draft  
**Input**: User description: "Add Sirilog to backend project"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Developer Console Observability (Priority: P1)

As a backend developer, I want application logs to be output to the console in a structured format so that I can easily read and debug issues during development.

**Why this priority**: Essential for immediate feedback and debugging during development cycles.

**Independent Test**: Can be validated by running the application and observing console output.

**Acceptance Scenarios**:

1. **Given** the application is starting up, **When** I view the console output, **Then** I see structured logs indicating startup progress (e.g. listening ports, database migration status).
2. **Given** an error occurs during a request, **When** I view the console, **Then** I see the exception details, stack trace, and error message clearly formatted.

---

### User Story 2 - Persistent File Logging (Priority: P2)

As a system administrator or developer, I want logs to be written to daily rolling files so that I can investigate issues that occurred in the past or in production environments.

**Why this priority**: Critical for post-incident analysis and auditing where console logs are ephemeral.

**Independent Test**: Can be validated by checking the file system after running the application.

**Acceptance Scenarios**:

1. **Given** the application has been running, **When** I check the `logs` directory, **Then** I see a log file with the current date (e.g., `log-20260119.txt`).
2. **Given** the application enters a new day, **When** logging occurs, **Then** a new log file is created for that day.

---

### User Story 3 - HTTP Request Logging (Priority: P3)

As a developer, I want HTTP requests to be logged efficiently (tracking method, path, status code, and duration) so that I can monitor API performance and traffic patterns.

**Why this priority**: Improves visibility into API usage and performance bottlenecks.

**Independent Test**: Can be validated by making API requests and checking logs for the request summary.

**Acceptance Scenarios**:

1. **Given** I make a GET request to an endpoint, **When** the request completes, **Then** a single log entry appears summarizing the request method, path, status code, and duration.
2. **Given** a request fails (500 error), **When** logged, **Then** the request log entry includes the 500 status code.

### Edge Cases

- What happens when the disk is full? (Serilog usually handles this gracefully or fails silently depending on config, but app should not crash).
- What happens if `appsettings.json` is missing Serilog config? (Should fall back to code defaults or basic logging).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST replace the default .NET logging with Serilog.
- **FR-002**: System MUST read logging configuration (MinimumLevel, Overrides) from `appsettings.json`.
- **FR-003**: System MUST write logs to the **Console** sink.
- **FR-004**: System MUST write logs to a **File** sink located in a `logs` directory.
- **FR-005**: File logs MUST use a daily rolling interval.
- **FR-006**: System MUST enrich logs with context properties (e.g., Application Name, Environment).
- **FR-007**: System MUST implement Serilog Request Logging middleware (`UseSerilogRequestLogging`) for streamlined HTTP logging.

### Key Entities *(include if feature involves data)*

- N/A (Infrastructure feature)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Application writes at least one startup log entry to Console upon launch.
- **SC-002**: A log file is created in the `logs` folder within 1 minute of application start.
- **SC-003**: HTTP Requests generate exactly one "Request completed" log entry instead of multiple default framework logs.
- **SC-004**: Exceptions are logged with full stack traces in both Console and File.
