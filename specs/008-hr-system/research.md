# Research: HR System - Core Employee & Attendance Management

**Feature**: 008-hr-system  
**Date**: 2026-01-17

## Overview

This document captures research findings and design decisions for implementing the HR System module in LeaveFlow.

---

## 1. Employee-User Relationship Pattern

### Decision
**One-to-One Mandatory Relationship** - Every Employee record MUST have a linked User account.

### Rationale
- Employees need system access for self-service features (attendance check-in, request submission)
- Simplifies authentication and authorization - reuse existing User-based auth
- Consistent with LeaveFlow's existing leave management where all leave requesters are Users
- Avoids complexity of managing two separate identity systems

### Alternatives Considered
| Option | Pros | Cons | Rejected Because |
|--------|------|------|------------------|
| Optional User | Supports non-login workers | Complex authorization, manual data entry burden | Most HR systems expect employee self-service |
| Separate Identity | Clean separation | Duplicate auth logic, session management complexity | Over-engineering for current scale |

### Implementation
- Add `EmployeeId` to User entity (nullable, 1:1)
- Employee creation triggers User creation with default "Employee" role
- Employee deletion soft-deletes User (preserves audit trail)

---

## 2. Employee ID Generation Strategy

### Decision
**Hybrid Auto-Generate with Override** - System suggests sequential ID with company prefix; HR can customize.

### Rationale
- Ensures uniqueness within company (system-enforced)
- Allows companies to maintain their existing ID schemes
- Reduces onboarding friction (auto-suggestion saves time)
- Prevents duplicate IDs across companies (company-scoped uniqueness)

### Alternatives Considered
| Option | Pros | Cons | Rejected Because |
|--------|------|------|------------------|
| Manual Only | Full control | Human error, duplicates, slow | Poor UX, validation overhead |
| Auto Only | Guaranteed unique | No flexibility | Some companies have existing ID systems |

### Implementation
- Store `EmployeeIdPrefix` per Company (default: "EMP")
- Track `LastEmployeeNumber` per Company
- Format: `{Prefix}-{Number:D4}` (e.g., "EMP-0001")
- Validate uniqueness on save regardless of source

---

## 3. Role & Permission Model

### Decision
**Separate HR Admin Role with Company Admin Inheritance**

### Rationale
- Separation of duties - HR functions can be delegated
- Company Admin retains full control as business owner
- Extensible for future role granularity (HR Manager, HR Assistant)
- Consistent with existing LeaveFlow role patterns

### Role Hierarchy
```
Company Admin (Role: "Admin")
    ├── Inherits: HR Admin permissions
    ├── Can: Assign HR Admin to users
    └── Can: All company settings

HR Admin (Role: "HRAdmin")
    ├── Can: Manage employees
    ├── Can: Manage attendance
    ├── Can: Manage schedules
    ├── Can: View HR reports
    └── Cannot: Modify other admins

Manager (Role: "Manager")
    ├── Can: View team attendance
    ├── Can: Approve OT/WFH requests
    └── Cannot: Modify employee data

Employee (Role: "Employee")
    ├── Can: View own profile
    ├── Can: Check in/out
    ├── Can: Submit requests
    └── Can: View own attendance
```

### Implementation
- Add "HRAdmin" to allowed roles enum
- Create `[Authorize(Policy = "HRAdmin")]` policy
- Policy allows "Admin" OR "HRAdmin" roles
- Manager sees only their direct reports (via ManagerId)

---

## 4. Department Hierarchy Pattern

### Decision
**Self-Referential Parent-Child with Materialized Path**

### Rationale
- Supports unlimited nesting depth for complex organizations
- Materialized path enables efficient subtree queries
- Parent-child relationship intuitive for org chart rendering
- Compatible with recursive CTE queries if needed

### Structure
```
Department
├── Id (PK)
├── ParentId (FK -> Department.Id, nullable)
├── Path (e.g., "/1/5/12/") - materialized path
├── Level (computed from path)
└── Children (navigation)
```

### Alternatives Considered
| Option | Pros | Cons | Rejected Because |
|--------|------|------|------------------|
| Adjacency List Only | Simple | Slow tree queries | Poor performance at scale |
| Nested Sets | Fast reads | Complex insert/move | Brittle for frequent updates |
| Closure Table | Fast all operations | Extra table, storage overhead | Over-engineering for expected scale |

### Implementation
- Update Path on insert/move
- Index on Path for subtree queries (`WHERE Path LIKE '/1/5/%'`)
- Limit depth to 10 levels (configurable)

---

## 5. Attendance Time Handling

### Decision
**UTC Storage with Timezone Display**

### Rationale
- Consistent across global teams
- Simplifies cross-timezone reporting
- Industry standard for timestamp storage
- Company timezone setting already exists

### Edge Cases

| Scenario | Handling |
|----------|----------|
| Night shift (cross midnight) | Link to shift start date; hours calculated correctly |
| DST transition | UTC unaffected; display adjusts |
| Missing check-out | Flag for HR attention; no calculated hours until resolved |
| Multiple check-ins | Prevent; show existing check-in time |

### Implementation
- Store `CheckInTimeUtc`, `CheckOutTimeUtc` as `DateTimeOffset`
- Store `Date` as attendance date (shift start date for night)
- Add `CompanyTimezone` to Company entity
- Convert to local on frontend display

---

## 6. Attendance Anomaly Detection

### Decision
**Schedule-Based Validation with Configurable Thresholds**

### Rationale
- Flexible grace periods per company
- Reduces false positives (e.g., 1-minute late isn't flagged)
- Supports different schedules/shifts
- Clear audit trail for HR

### Anomaly Types
| Type | Detection | Default Threshold |
|------|-----------|-------------------|
| Late Arrival | CheckIn > Schedule.StartTime + GracePeriod | 15 minutes |
| Early Departure | CheckOut < Schedule.EndTime - GracePeriod | 15 minutes |
| Missing Check-In | No CheckIn by EOD | End of scheduled day |
| Missing Check-Out | CheckIn exists, no CheckOut by EOD | End of scheduled day |
| Overtime Unapproved | Hours > Schedule.Hours + 30min, no approved OT | 30 minutes |

### Implementation
- Add `GracePeriodMinutes` to WorkSchedule
- Background job checks anomalies at EOD
- Store `AttendanceFlags` (bitwise) on Attendance record
- HR dashboard shows flagged records

---

## 7. Org Chart Visualization Library

### Decision
**Angular CDK + Custom D3.js Rendering**

### Rationale
- Angular CDK provides accessibility and keyboard navigation
- D3.js offers precise control over tree visualization
- No heavy dependency on third-party org chart libraries
- Performance optimized for 500+ nodes

### Alternatives Considered
| Option | Pros | Cons | Rejected Because |
|--------|------|------|------------------|
| ngx-org-chart | Quick setup | Limited customization | Doesn't match LeaveFlow design system |
| PrimeNG OrgChart | Feature-rich | Heavy bundle, styling conflicts | Performance concerns |
| Pure CSS/Flexbox | Lightweight | Complex for large trees | Poor scalability |

### Implementation
- Virtual scrolling for large trees
- Expand/collapse subtrees
- Search highlights matching nodes
- Click to view quick-view, double-click to navigate

---

## 8. Document Storage Strategy

### Decision
**Existing File Storage with Document Metadata Table**

### Rationale
- Reuse LeaveFlow's existing storage mechanism
- Separation of file storage and metadata
- Supports document expiry tracking
- Easy to migrate to cloud storage later

### Document Types
```csharp
enum DocumentType
{
    NationalId,
    Passport,
    EmploymentContract,
    Certificate,
    Photo,
    Other
}
```

### Implementation
- `EmployeeDocument` table with `StorageReference` (path/URL)
- File validation: allow PDF, JPG, PNG, DOC, DOCX
- Max size: 10 MB per file
- Total per employee: 50 MB default

---

## 9. Export Functionality

### Decision
**Excel Export using ClosedXML (existing dependency)**

### Rationale
- Already used for leave reports
- Consistent export format across features
- Supports formatting, multiple sheets
- No additional dependencies

### Export Formats
| Report | Columns | Filters |
|--------|---------|---------|
| Employee List | ID, Name, Dept, Title, Status, HireDate, Email | Status, Dept |
| Attendance Report | Date, Employee, CheckIn, CheckOut, Hours, Status, Flags | DateRange, Dept, Employee |
| Overtime Summary | Employee, Month, Approved, Actual, Variance | Month, Dept |

### Implementation
- Reuse `ExcelExportService` pattern from leave reports
- Add HR-specific report methods
- Support async generation for large datasets

---

## 10. API Design Patterns

### Decision
**RESTful with Resource-Based URLs**

### Endpoints Structure
```
/api/hr/employees               # CRUD for employees
/api/hr/employees/{id}/documents # Employee documents
/api/hr/departments             # CRUD for departments
/api/hr/departments/tree        # Org chart data
/api/hr/attendance              # Attendance records
/api/hr/attendance/check-in     # POST - check in
/api/hr/attendance/check-out    # POST - check out
/api/hr/schedules               # Work schedules
/api/hr/requests/overtime       # OT requests
/api/hr/requests/wfh            # WFH requests
```

### Pagination
- Default: 25 items
- Max: 100 items
- Format: `?page=1&pageSize=25&sortBy=name&sortDir=asc`

### Filtering
- Query params: `?departmentId=5&status=Active&search=john`
- Date ranges: `?startDate=2026-01-01&endDate=2026-01-31`

---

## Summary

All technical unknowns have been resolved. Proceed to Phase 1 for data model and API contract generation.
