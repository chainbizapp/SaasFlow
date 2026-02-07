# Quickstart: HR Employee Lifecycle

## Prerequisites
- .NET 10 SDK
- Node.js 20+
- PostgreSQL running locally

## Database Update
1. Create new migration for HR schema extensions:
   ```bash
   cd backend/src/SaasFlow.Infrastructure
   dotnet ef migrations add EnhanceHRLifecycle --startup-project ../SaasFlow.Api
   dotnet ef database update --startup-project ../SaasFlow.Api
   ```

## Development Workflow
1. **Backend**: Implement Entities in `SaasFlow.Core`, then Services in `SaasFlow.Infrastructure`.
   - Start with `Employee` entity extensions.
   - Implement `AuditService` early as it intercepts other changes.
2. **Frontend**: Update `EmployeeService` in Angular.
   - Create new components for `AssetManagement`, `LifecycleChecklist`.
   - Update `EmployeeProfile` to show new sets of data (tabs).

## Testing
- **Backend Tests**: Run `dotnet test` in `SaasFlow.Tests`.
  - Focus on `EmployeeServiceTests` for lifecycle transitions.
- **Frontend Tests**: Run `ng test` for component logic.
