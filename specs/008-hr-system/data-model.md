# Data Model: HR System - Core Employee & Attendance Management

**Feature**: 008-hr-system  
**Date**: 2026-01-17

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              COMPANY (existing)                             │
│  Has many: Users, Employees, Departments, WorkSchedules                     │
└─────────────────────────────────────────────────────────────────────────────┘
           │                    │                        │
           │                    │                        │
           ▼                    ▼                        ▼
┌─────────────────┐   ┌─────────────────┐      ┌─────────────────┐
│      USER       │   │   DEPARTMENT    │      │  WORK_SCHEDULE  │
│   (existing)    │◄──│                 │      │                 │
│                 │   │ ParentId (self) │      │                 │
│ + EmployeeId    │   │                 │      │                 │
└────────┬────────┘   └────────┬────────┘      └────────┬────────┘
         │                     │                        │
         │ 1:1                 │ 1:N                    │ N:1
         ▼                     ▼                        │
┌─────────────────────────────────────────────────────────────────┐
│                           EMPLOYEE                               │
│  EmployeeId, DepartmentId, ManagerId (self), WorkScheduleId     │
│  + PersonalInfo, EmploymentDetails, Status                       │
└────────┬──────────────────────┬──────────────────────┬──────────┘
         │                      │                      │
         │ 1:N                  │ 1:N                  │ 1:N
         ▼                      ▼                      ▼
┌───────────────┐    ┌─────────────────┐    ┌──────────────────┐
│  EMERGENCY    │    │   EMPLOYEE      │    │   EMPLOYMENT     │
│   CONTACT     │    │   DOCUMENT      │    │    HISTORY       │
└───────────────┘    └─────────────────┘    └──────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                         ATTENDANCE                               │
│  EmployeeId, Date, CheckIn, CheckOut, Status, Flags             │
└────────┬────────────────────────────────────────────────────────┘
         │
         │ Related
         ▼
┌───────────────────┐        ┌───────────────────┐
│  OVERTIME_REQUEST │        │    WFH_REQUEST    │
│  EmployeeId,      │        │  EmployeeId,      │
│  ApproverId       │        │  ApproverId       │
└───────────────────┘        └───────────────────┘
```

---

## Entities

### 1. Department

Organizational unit for grouping employees.

```csharp
public class Department
{
    public int Id { get; set; }
    
    [Required]
    public int CompanyId { get; set; }
    public Company Company { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; }
    
    [MaxLength(20)]
    public string? Code { get; set; }  // e.g., "ENG", "HR", "FIN"
    
    // Hierarchy
    public int? ParentId { get; set; }
    public Department? Parent { get; set; }
    
    [MaxLength(200)]
    public string Path { get; set; } = "/";  // Materialized path: "/1/5/12/"
    
    public int Level { get; set; } = 0;  // Computed from path
    
    [MaxLength(500)]
    public string? Description { get; set; }
    
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation
    public ICollection<Department> Children { get; set; } = new List<Department>();
    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
}
```

**Validation Rules:**
- Name: Required, 1-100 characters, unique within company
- Code: Optional, 1-20 characters, unique within company if provided
- ParentId: Must reference valid department in same company
- Path: Auto-generated on create/move

**Indexes:**
- `IX_Department_CompanyId`
- `IX_Department_ParentId`
- `IX_Department_Path` (for subtree queries)
- `UQ_Department_CompanyId_Name`
- `UQ_Department_CompanyId_Code`

---

### 2. Employee

Core entity representing a person employed by the company.

```csharp
public class Employee
{
    public int Id { get; set; }
    
    [Required]
    public int CompanyId { get; set; }
    public Company Company { get; set; }
    
    // Link to User (1:1 mandatory)
    [Required]
    public int UserId { get; set; }
    public User User { get; set; }
    
    // Employee Identification
    [Required]
    [MaxLength(20)]
    public string EmployeeCode { get; set; }  // e.g., "EMP-0001"
    
    // Personal Information
    [Required]
    [MaxLength(100)]
    public string FullName { get; set; }
    
    [MaxLength(255)]
    public string? Email { get; set; }  // Mirrors User.Email
    
    [MaxLength(20)]
    public string? Phone { get; set; }
    
    public DateTime? DateOfBirth { get; set; }
    
    [MaxLength(10)]
    public string? Gender { get; set; }  // Male, Female, Other
    
    [MaxLength(500)]
    public string? Address { get; set; }
    
    [MaxLength(500)]
    public string? ProfilePhotoUrl { get; set; }
    
    // Employment Details
    public int? DepartmentId { get; set; }
    public Department? Department { get; set; }
    
    [MaxLength(100)]
    public string? JobTitle { get; set; }
    
    [MaxLength(20)]
    public string? JobGrade { get; set; }  // e.g., "L1", "L2", "Senior"
    
    [Required]
    public DateTime HireDate { get; set; }
    
    public DateTime? TerminationDate { get; set; }
    
    [Required]
    [MaxLength(20)]
    public string EmploymentType { get; set; } = "FullTime";  // FullTime, PartTime, Contract, Intern
    
    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Active";  // Active, OnLeave, Probation, Suspended, Inactive
    
    // Reporting
    public int? ManagerId { get; set; }
    public Employee? Manager { get; set; }
    
    // Work Schedule
    public int? WorkScheduleId { get; set; }
    public WorkSchedule? WorkSchedule { get; set; }
    
    // Metadata
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public ICollection<Employee> DirectReports { get; set; } = new List<Employee>();
    public ICollection<EmergencyContact> EmergencyContacts { get; set; } = new List<EmergencyContact>();
    public ICollection<EmployeeDocument> Documents { get; set; } = new List<EmployeeDocument>();
    public ICollection<EmploymentHistory> EmploymentHistory { get; set; } = new List<EmploymentHistory>();
    public ICollection<Attendance> AttendanceRecords { get; set; } = new List<Attendance>();
}
```

**Enums:**
```csharp
public enum EmploymentType
{
    FullTime,
    PartTime,
    Contract,
    Intern
}

public enum EmployeeStatus
{
    Active,
    OnLeave,
    Probation,
    Suspended,
    Inactive
}
```

**Validation Rules:**
- EmployeeCode: Required, unique within company
- FullName: Required, 1-100 characters
- Email: Valid email format if provided
- HireDate: Required, cannot be future date
- ManagerId: Must be employee in same company, cannot be self
- DepartmentId: Must be department in same company

**Indexes:**
- `IX_Employee_CompanyId`
- `IX_Employee_UserId` (unique)
- `IX_Employee_DepartmentId`
- `IX_Employee_ManagerId`
- `IX_Employee_Status`
- `UQ_Employee_CompanyId_EmployeeCode`

---

### 3. EmergencyContact

Emergency contact person for an employee.

```csharp
public class EmergencyContact
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string Relationship { get; set; }  // Spouse, Parent, Sibling, etc.
    
    [Required]
    [MaxLength(20)]
    public string Phone { get; set; }
    
    [MaxLength(20)]
    public string? AlternatePhone { get; set; }
    
    public bool IsPrimary { get; set; } = false;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
```

**Validation Rules:**
- Each employee can have up to 3 emergency contacts
- At least one phone number required
- Only one can be marked as primary per employee

---

### 4. EmployeeDocument

Files attached to employee records.

```csharp
public class EmployeeDocument
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string DocumentType { get; set; }  // NationalId, Passport, Contract, Certificate, Photo, Other
    
    [Required]
    [MaxLength(200)]
    public string FileName { get; set; }
    
    [Required]
    [MaxLength(500)]
    public string StorageReference { get; set; }  // File path or URL
    
    [MaxLength(50)]
    public string? MimeType { get; set; }
    
    public long FileSizeBytes { get; set; }
    
    public DateTime? ExpiryDate { get; set; }  // For documents that expire (e.g., certifications)
    
    [MaxLength(500)]
    public string? Notes { get; set; }
    
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    
    public int UploadedByUserId { get; set; }
    public User UploadedBy { get; set; }
}
```

**Allowed File Types:**
- PDF, JPG, JPEG, PNG, DOC, DOCX

**Validation Rules:**
- Max file size: 10 MB
- Max total per employee: 50 MB
- DocumentType must be valid enum value

---

### 5. EmploymentHistory

Record of position/department changes.

```csharp
public class EmploymentHistory
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string ChangeType { get; set; }  // Hired, Promotion, Transfer, TitleChange, StatusChange, Terminated
    
    [Required]
    public DateTime EffectiveDate { get; set; }
    
    // Previous Values (JSON or separate fields)
    [MaxLength(100)]
    public string? PreviousDepartment { get; set; }
    
    [MaxLength(100)]
    public string? PreviousJobTitle { get; set; }
    
    [MaxLength(20)]
    public string? PreviousStatus { get; set; }
    
    // New Values
    [MaxLength(100)]
    public string? NewDepartment { get; set; }
    
    [MaxLength(100)]
    public string? NewJobTitle { get; set; }
    
    [MaxLength(20)]
    public string? NewStatus { get; set; }
    
    [MaxLength(500)]
    public string? Notes { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public int CreatedByUserId { get; set; }
    public User CreatedBy { get; set; }
}
```

**Enums:**
```csharp
public enum EmploymentChangeType
{
    Hired,
    Promotion,
    Transfer,
    TitleChange,
    StatusChange,
    Terminated
}
```

---

### 6. WorkSchedule

Definition of working hours.

```csharp
public class WorkSchedule
{
    public int Id { get; set; }
    
    [Required]
    public int CompanyId { get; set; }
    public Company Company { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; }  // e.g., "Standard 9-6", "Night Shift"
    
    [Required]
    public TimeOnly StartTime { get; set; }  // e.g., 09:00
    
    [Required]
    public TimeOnly EndTime { get; set; }  // e.g., 18:00
    
    public int BreakDurationMinutes { get; set; } = 60;  // Lunch break
    
    public int GracePeriodMinutes { get; set; } = 15;  // Late/early threshold
    
    [Required]
    [MaxLength(20)]
    public string WorkingDays { get; set; } = "Mon,Tue,Wed,Thu,Fri";  // Comma-separated
    
    public bool IsNightShift { get; set; } = false;  // Crosses midnight
    
    public bool IsDefault { get; set; } = false;  // Default schedule for company
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation
    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
}
```

**Validation Rules:**
- Name: Required, unique within company
- StartTime/EndTime: Valid time, EndTime can be less than StartTime for night shifts
- WorkingDays: Valid day abbreviations (Mon-Sun)
- Only one default per company

---

### 7. Attendance

Daily attendance record.

```csharp
public class Attendance
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; }
    
    [Required]
    public DateOnly Date { get; set; }  // Attendance date (shift start for night shift)
    
    public DateTimeOffset? CheckInTime { get; set; }  // UTC
    
    public DateTimeOffset? CheckOutTime { get; set; }  // UTC
    
    public decimal? WorkedHours { get; set; }  // Calculated, null if incomplete
    
    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Absent";  // Present, Late, Absent, WFH, Holiday, Leave
    
    public int Flags { get; set; } = 0;  // Bitwise: 1=Late, 2=EarlyOut, 4=MissingPunch, 8=OvertimeUnapproved
    
    [MaxLength(500)]
    public string? Notes { get; set; }
    
    // For HR corrections
    public bool IsManualEntry { get; set; } = false;
    
    public int? ModifiedByUserId { get; set; }
    public User? ModifiedBy { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
```

**Enums:**
```csharp
public enum AttendanceStatus
{
    Present,
    Late,
    Absent,
    WFH,
    Holiday,
    Leave
}

[Flags]
public enum AttendanceFlags
{
    None = 0,
    LateArrival = 1,
    EarlyDeparture = 2,
    MissingPunch = 4,
    OvertimeUnapproved = 8
}
```

**Business Rules:**
- One record per employee per date per company
- WorkedHours = (CheckOutTime - CheckInTime) - BreakDuration
- Flags calculated based on WorkSchedule
- Second check-in same day blocked
- Missing check-out flagged at EOD

**Indexes:**
- `IX_Attendance_EmployeeId_Date` (unique)
- `IX_Attendance_Date`
- `IX_Attendance_Status`

---

### 8. OvertimeRequest

Request for extra working hours.

```csharp
public class OvertimeRequest
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; }
    
    [Required]
    public DateOnly OvertimeDate { get; set; }
    
    [Required]
    public decimal ExpectedHours { get; set; }  // Requested OT hours
    
    public decimal? ActualHours { get; set; }  // Tracked after completion
    
    [Required]
    [MaxLength(500)]
    public string Reason { get; set; }
    
    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Pending";  // Pending, Approved, Rejected
    
    public int? ApproverId { get; set; }
    public Employee? Approver { get; set; }
    
    public DateTime? ApprovedAt { get; set; }
    
    [MaxLength(500)]
    public string? ApproverComments { get; set; }
    
    public DateTime RequestedAt { get; set; } = DateTime.UtcNow;
}
```

---

### 9. WFHRequest

Request to work from home.

```csharp
public class WFHRequest
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee Employee { get; set; }
    
    [Required]
    public DateOnly WFHDate { get; set; }  // Single date per request
    
    [Required]
    [MaxLength(500)]
    public string Reason { get; set; }
    
    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Pending";  // Pending, Approved, Rejected
    
    public int? ApproverId { get; set; }
    public Employee? Approver { get; set; }
    
    public DateTime? ApprovedAt { get; set; }
    
    [MaxLength(500)]
    public string? ApproverComments { get; set; }
    
    public DateTime RequestedAt { get; set; } = DateTime.UtcNow;
}
```

---

## Modifications to Existing Entities

### User (existing)

Add optional Employee link:

```csharp
// Add to User entity
public int? EmployeeId { get; set; }
public Employee? Employee { get; set; }
```

### Company (existing)

Add HR-related settings:

```csharp
// Add to Company entity
[MaxLength(10)]
public string? EmployeeIdPrefix { get; set; } = "EMP";

public int LastEmployeeNumber { get; set; } = 0;

[MaxLength(50)]
public string? Timezone { get; set; } = "Asia/Bangkok";  // IANA timezone

public ICollection<Department> Departments { get; set; } = new List<Department>();
public ICollection<Employee> Employees { get; set; } = new List<Employee>();
public ICollection<WorkSchedule> WorkSchedules { get; set; } = new List<WorkSchedule>();
```

---

## Database Migration Order

1. Add columns to `Company` table
2. Create `Departments` table
3. Create `WorkSchedules` table
4. Create `Employees` table
5. Create `EmergencyContacts` table
6. Create `EmployeeDocuments` table
7. Create `EmploymentHistory` table
8. Add `EmployeeId` column to `Users` table
9. Create `Attendance` table
10. Create `OvertimeRequests` table
11. Create `WFHRequests` table
12. Create default work schedule per existing company
13. Seed default department per existing company (optional)
