# Implementation Plan - Backend Serilog Integration

## 1. Technical Context

### Architecture Alignment
- **Component**: Backend Services (`LeaveFlow.Api`, `LeaveFlow.Infrastructure`)
- **Pattern**: Infrastructure Service Configuration
- **State**: No state changes; adds logging infrastructure.
- **Integration**: Replaces `Microsoft.Extensions.Logging` default provider with `Serilog.AspNetCore`.

### Dependencies
- **Existing**: .NET 10, Entity Framework Core
- **New (NuGet)**:
    - `Serilog` (Core logging library)
    - `Serilog.AspNetCore` (ASP.NET Core integration)
    - `Serilog.Sinks.Console` (Console output)
    - `Serilog.Sinks.File` (File output)
    - `Serilog.Settings.Configuration` (Read config from appsettings)

### Unknowns & Clarifications
- **Clarification 1**: Is there a specific retention policy for log files?
    - *Assumption*: 30 days default retention is standard for rolling files.
- **Clarification 2**: Should we log PII (Personally Identifiable Information)?
    - *Constraint*: Avoid logging sensitive PII (passwords, tokens) in message templates.

## 2. Constitution Check

### Core Principles
- [x] **I. User-Centric Design**: N/A (Infrastructure).
- [x] **II. Modern Technology Stack**: Uses .NET 10 compatible Serilog libraries.
- [x] **III. Clean Architecture**: Logging is a cross-cutting concern configured in the composition root (`Program.cs`) and abstractions (`ILogger` interface) remain unchanged if used correctly (though Serilog replaces the provider).
- [x] **IV. Automation & Quality**: Enables better debugging and quality monitoring.
- [x] **V. Security & Privacy**: Must ensure logs do not leak sensitive data.

### Technology Standards
- [x] **Frameworks**: .NET 10 compatible.
- [x] **Data Persistence**: N/A.

### Evaluation
- **Pass**: Yes.
- **Risks**: File I/O permissions in production (handled by container/deployment config), Disk space usage (mitigated by rolling file retention).

## Phase 0: Outline & Research

### Research Tasks
- [ ] Research best practices for Serilog in .NET 10 Minimal APIs.
- [ ] Determine optimal `Log.Logger` initialization point (before Host.CreateBuilder vs inside).
- [ ] Investigate `Serilog.Expressions` for filtering if needed later.

### Findings (to be populated in research.md)
- **Decision**: Initialize Serilog *before* the host builder to catch startup exceptions.
- **Decision**: Use `UseSerilogRequestLogging` middleware for cleaner HTTP logs.

## Phase 1: Design & Contracts

### Data Model (`data-model.md`)
- N/A (No database schema changes).

### Contracts (`contracts/`)
- N/A (No new API endpoints).

### Agent Context
- Update `backend/Gemini.md` (or equivalent) to include Serilog in "Active Technologies".

## Phase 2: Implementation

### Steps
1.  **Install Dependencies**: Add Serilog NuGet packages to `LeaveFlow.Api`.
    - `Serilog.AspNetCore`
    - `Serilog.Sinks.File`
    - `Serilog.Settings.Configuration`
2.  **Configuration**: Update `appsettings.json` and `appsettings.Development.json` with Serilog sections.
    - Define WriteTo Console and File.
    - Set MinimumLevel defaults and overrides (e.g., limit EF Core verbosity).
3.  **Bootstrap**: Modify `Program.cs` to configure Serilog.
    - Wrap main logic in `try-catch-finally` to log "Host terminated unexpectedly".
    - `builder.Host.UseSerilog()`.
    - `app.UseSerilogRequestLogging()`.
4.  **Verification**: Run app and verify:
    - Console output format changes.
    - `logs/` directory creation.
    - Request logging on API hits.
