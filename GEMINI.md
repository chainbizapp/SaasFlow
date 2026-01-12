# LeaveFlow Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-01-12

## Active Technologies

- .NET 10 (C#) + Entity Framework Core, Npgsql (PostgreSQL), Swashbuckle (OpenAPI) (002-backend-data-services)

## Project Structure

```text
src/
tests/
```

## Commands

# Add commands for .NET 10 (C#)

## Code Style

.NET 10 (C#): Follow standard conventions

## Recent Changes

- 002-backend-data-services: Added .NET 10 (C#) + Entity Framework Core, Npgsql (PostgreSQL), Swashbuckle (OpenAPI)
- 004-leave-approval-assignment: Implemented admin ability to assign leave approvers, with default assignment to company admin for new users.
- 005-leave-approval-workflow: Implemented approval queue and actions (Approve/Reject) for assigned approvers.

<!-- MANUAL ADDITIONS START -->
- 006-leave-reports: Added Excel report generation for Company Admins (ClosedXML).
<!-- MANUAL ADDITIONS END -->
