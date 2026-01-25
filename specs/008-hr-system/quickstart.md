# Quickstart Guide: HR System Development

**Feature**: 008-hr-system  
**Date**: 2026-01-17

## Prerequisites

- .NET 10 SDK installed
- Node.js 20+ and npm
- PostgreSQL 15+ running
- LeaveFlow backend and frontend already set up

## Getting Started

### 1. Branch Setup

```bash
# Ensure you're on the feature branch
git checkout 008-hr-system
```

### 2. Database Migration

After creating the new entities, generate and apply migrations:

```bash
cd backend/src/LeaveFlow.Api

# Create migration for HR entities
dotnet ef migrations add AddHREntities -p ../LeaveFlow.Infrastructure -s .

# Apply migration
dotnet ef database update
```

### 3. Backend Development

#### Project Structure

```
backend/src/
├── LeaveFlow.Api/
│   └── Controllers/
│       ├── EmployeesController.cs      # Employee CRUD + documents
│       ├── DepartmentsController.cs    # Department + org chart
│       ├── AttendanceController.cs     # Check-in/out + management
│       ├── WorkSchedulesController.cs  # Schedule management
│       └── HRRequestsController.cs     # OT + WFH requests
├── LeaveFlow.Core/
│   ├── Entities/
│   │   ├── DomainEntities.cs           # Modify: Add EmployeeId to User
│   │   └── HREntities.cs               # NEW: All HR entities
│   └── Interfaces/
│       ├── IEmployeeService.cs
│       ├── IDepartmentService.cs
│       ├── IAttendanceService.cs
│       ├── IWorkScheduleService.cs
│       └── IHRRequestService.cs
└── LeaveFlow.Infrastructure/
    ├── Services/
    │   ├── EmployeeService.cs
    │   ├── DepartmentService.cs
    │   ├── AttendanceService.cs
    │   ├── WorkScheduleService.cs
    │   └── HRRequestService.cs
    └── Data/
        └── AppDbContext.cs             # Add DbSets for new entities
```

#### Add DbSets to AppDbContext

```csharp
// In AppDbContext.cs
public DbSet<Department> Departments { get; set; }
public DbSet<Employee> Employees { get; set; }
public DbSet<EmergencyContact> EmergencyContacts { get; set; }
public DbSet<EmployeeDocument> EmployeeDocuments { get; set; }
public DbSet<EmploymentHistory> EmploymentHistory { get; set; }
public DbSet<WorkSchedule> WorkSchedules { get; set; }
public DbSet<Attendance> Attendances { get; set; }
public DbSet<OvertimeRequest> OvertimeRequests { get; set; }
public DbSet<WFHRequest> WFHRequests { get; set; }
```

#### Register Services

```csharp
// In Program.cs or DI setup
builder.Services.AddScoped<IEmployeeService, EmployeeService>();
builder.Services.AddScoped<IDepartmentService, DepartmentService>();
builder.Services.AddScoped<IAttendanceService, AttendanceService>();
builder.Services.AddScoped<IWorkScheduleService, WorkScheduleService>();
builder.Services.AddScoped<IHRRequestService, HRRequestService>();
```

#### Authorization Policies

```csharp
// Add HR Admin policy
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("HRAdmin", policy =>
        policy.RequireRole("Admin", "HRAdmin"));
    
    options.AddPolicy("Manager", policy =>
        policy.RequireRole("Admin", "HRAdmin", "Manager"));
});
```

### 4. Frontend Development

#### Project Structure

```
frontend/src/app/
├── features/
│   └── hr/                             # NEW feature module
│       ├── hr.module.ts
│       ├── hr-routing.module.ts
│       ├── employees/
│       │   ├── employee-list/
│       │   ├── employee-form/
│       │   ├── employee-profile/
│       │   └── org-chart/
│       ├── attendance/
│       │   ├── check-in/
│       │   ├── attendance-list/
│       │   └── attendance-report/
│       ├── schedules/
│       │   ├── schedule-list/
│       │   └── schedule-form/
│       └── requests/
│           ├── ot-request/
│           ├── wfh-request/
│           └── request-approval/
├── core/
│   ├── services/
│   │   ├── employee.service.ts
│   │   ├── department.service.ts
│   │   ├── attendance.service.ts
│   │   ├── schedule.service.ts
│   │   └── hr-request.service.ts
│   └── guards/
│       └── hr-admin.guard.ts
└── shared/
    └── components/
        └── org-chart/
```

#### Generate Module and Components

```bash
cd frontend

# Generate HR module
ng generate module features/hr --routing

# Generate employee components
ng generate component features/hr/employees/employee-list
ng generate component features/hr/employees/employee-form
ng generate component features/hr/employees/employee-profile
ng generate component features/hr/employees/org-chart

# Generate attendance components
ng generate component features/hr/attendance/check-in
ng generate component features/hr/attendance/attendance-list
ng generate component features/hr/attendance/attendance-report

# Generate schedule components
ng generate component features/hr/schedules/schedule-list
ng generate component features/hr/schedules/schedule-form

# Generate request components
ng generate component features/hr/requests/ot-request
ng generate component features/hr/requests/wfh-request
ng generate component features/hr/requests/request-approval

# Generate services
ng generate service core/services/employee
ng generate service core/services/department
ng generate service core/services/attendance
ng generate service core/services/schedule
ng generate service core/services/hr-request

# Generate guard
ng generate guard core/guards/hr-admin --implements CanActivate
```

#### Add Routes

```typescript
// In app.routes.ts
{
  path: 'hr',
  loadChildren: () => import('./features/hr/hr.module').then(m => m.HrModule),
  canActivate: [AuthGuard]
}

// In hr-routing.module.ts
const routes: Routes = [
  { path: '', redirectTo: 'employees', pathMatch: 'full' },
  { 
    path: 'employees', 
    component: EmployeeListComponent,
    canActivate: [HRAdminGuard]
  },
  { path: 'employees/new', component: EmployeeFormComponent },
  { path: 'employees/:id', component: EmployeeProfileComponent },
  { path: 'org-chart', component: OrgChartComponent },
  { path: 'attendance', component: AttendanceListComponent },
  { path: 'check-in', component: CheckInComponent },
  { path: 'schedules', component: ScheduleListComponent },
  { path: 'requests/overtime', component: OtRequestComponent },
  { path: 'requests/wfh', component: WfhRequestComponent },
  { path: 'requests/approval', component: RequestApprovalComponent }
];
```

### 5. API Contracts Reference

API specifications are in `specs/008-hr-system/contracts/`:

| File | Description |
|------|-------------|
| `employees-api.yaml` | Employee CRUD, documents, emergency contacts |
| `departments-api.yaml` | Department CRUD, org tree |
| `attendance-api.yaml` | Check-in/out, attendance management |
| `schedules-api.yaml` | Work schedule management |
| `requests-api.yaml` | OT and WFH request workflows |

Use [Swagger Editor](https://editor.swagger.io/) or OpenAPI tools to review.

### 6. Running the Application

```bash
# Terminal 1: Backend
cd backend/src/LeaveFlow.Api
dotnet run

# Terminal 2: Frontend
cd frontend
npm start
```

Access:
- Frontend: http://localhost:4200
- Backend API: http://localhost:5000
- Swagger: http://localhost:5000/swagger

### 7. Testing

#### Backend Tests

```bash
cd backend/tests/LeaveFlow.Tests
dotnet test
```

Key test areas:
- `EmployeeServiceTests` - Employee CRUD, ID generation
- `AttendanceServiceTests` - Check-in/out, hour calculation
- `DepartmentServiceTests` - Hierarchy, path management

#### Frontend Tests

```bash
cd frontend
ng test
```

### 8. Common Tasks

#### Adding a New Employee (API Call)

```bash
curl -X POST http://localhost:5000/api/hr/employees \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "email": "john.doe@example.com",
    "hireDate": "2026-01-17",
    "employmentType": "FullTime",
    "departmentId": 1
  }'
```

#### Check In (API Call)

```bash
curl -X POST http://localhost:5000/api/hr/attendance/check-in \
  -H "Authorization: Bearer $TOKEN"
```

### 9. Design References

- **Data Model**: See `data-model.md` for entity details
- **Research**: See `research.md` for design decisions
- **Spec**: See `spec.md` for functional requirements

### 10. Key Implementation Notes

1. **Employee ID**: Auto-generates with company prefix. Check `GET /employees/next-code` before showing form.

2. **User Creation**: Employee creation auto-creates User with "Employee" role. Use same email.

3. **Attendance Calculation**: 
   ```
   WorkedHours = (CheckOutTime - CheckInTime) - BreakMinutes
   ```

4. **Night Shifts**: If `IsNightShift = true`, EndTime < StartTime is valid. Calculate hours across midnight.

5. **Tenant Isolation**: All queries MUST filter by `CompanyId`. Use `ICurrentUserService.CompanyId`.

6. **Org Chart**: Use `GET /departments/tree` for hierarchical data. Frontend renders with D3.js or similar.

7. **Approval Flow**: OT/WFH requests go to employee's manager (via `ManagerId`). HR Admin can approve any.

---

## Next Steps

1. Review `tasks.md` (after running `/speckit.tasks`)
2. Start with P1 tasks (Employee Management, Attendance)
3. Implement backend services first, then controllers
4. Build frontend components with mock data
5. Integrate frontend with backend APIs
6. Add unit and integration tests
