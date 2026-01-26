# Quickstart: HR Document Requirements

## Implementation Order

1. **Backend Core**: Add `DocumentRequirement` entity and update `EmployeeDocument`.
2. **Backend Infrastructure**: EF Core configuration, Migration, Repository methods.
3. **Backend API**: `DocumentRequirementsController` with file handling logic.
4. **Frontend Core**: Services for Requirements API.
5. **Frontend HR Settings**: New page to manage requirements list (CRUD + uploads).
6. **Frontend Onboarding**: Update wizard to fetch requirements and enforce mandatory uploads.
7. **Frontend Offboarding**: Update modal/page to fetch requirements and enforce mandatory uploads.

## Key Files to Create/Modify

### Backend
- `src/LeaveFlow.Core/Entities/DocumentRequirement.cs` (New)
- `src/LeaveFlow.Core/Entities/EmployeeDocument.cs` (Modify)
- `src/LeaveFlow.Infrastructure/Data/AppDbContext.cs` (Modify)
- `src/LeaveFlow.Infrastructure/Services/DocumentRequirementService.cs` (New)
- `src/LeaveFlow.Api/Controllers/DocumentRequirementsController.cs` (New)

### Frontend
- `src/app/core/services/document-requirement.service.ts` (New)
- `src/app/features/hr/settings/document-requirements/` (New Components)
- `src/app/features/hr/employees/employee-form/employee-form.component.ts` (Modify)
- `src/app/features/hr/employees/employee-profile/employee-profile.component.ts` (Modify - for Offboarding)

## Database Migration
Run: `dotnet ef migrations add AddDocumentRequirements -s src/LeaveFlow.Api -p src/LeaveFlow.Infrastructure`
