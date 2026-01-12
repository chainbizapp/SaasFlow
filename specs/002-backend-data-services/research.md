# Research Findings: Backend Data Services

> **Context**: Building a .NET 10 Web API with EF Core and PostgreSQL for the LeaveFlow application.

## Decisions & Rationale

### 1. Database Infrastructure
**Decision**: PostgreSQL running in a Docker container.
**Rationale**: 
- Matches the Project Constitution.
- Zero-install footprint on the specific machine (no need to install Postgres server locally).
- Production parity (easy to deploy to cloud later).
**Implementation Details**:
- **Image**: `postgres:17-alpine` (latest stable).
- **Port**: 5432 (mapped to host).
- **Volume**: Docker volume for data persistence spanning restarts.

### 2. Project Structure (Clean Architecture)
**Decision**: Split solution into `LeaveFlow.Api` (Web), `LeaveFlow.Core` (Domain/Entities), and `LeaveFlow.Infrastructure` (EF Core/DB).
**Rationale**:
- Enforces dependency rule (Core depends on nothing).
- deeply aligned with Constitution Principle III (Clean Architecture).
- Simplifies testing of business logic in Core.

### 3. Authentication (JWT Skeleton)
**Decision**: Simple JWT implementation with a "Dev" signing key.
**Rationale**:
- Requirement is for a skeleton/mock auth to unblock frontend.
- Standard Bearer scheme allows frontend to implement the real interceptor logic immediately.
- **Key**: A hardcoded string in `appsettings.Development.json` (e.g., "super-secret-dev-key-at-least-32-chars").

## Technical Stack Verification

- **.NET SDK**: `dotnet --version` should return 10.x.
- **Tools**: `dotnet tool install --global dotnet-ef`.

## Development Workflows

### Database Migration
1. `dotnet ef migrations add InitialCreate -p LeaveFlow.Infrastructure -s LeaveFlow.Api`
2. `dotnet ef database update -p LeaveFlow.Infrastructure -s LeaveFlow.Api`

### Docker Command
```bash
docker run -e POSTGRES_PASSWORD=password -e POSTGRES_USER=admin -e POSTGRES_DB=leaveflow -p 5432:5432 -v leaveflow_data:/var/lib/postgresql/data -d postgres:17-alpine
```
