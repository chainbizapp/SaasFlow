using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities;

#region Enums

public enum EmploymentType
{
    FullTime,
    PartTime,
    Contract,
    Intern
}

public enum EmployeeStatus
{
    Onboarding,
    Active,
    OnLeave,
    Probation,
    Suspended,
    Resigned,
    Terminated,
    Inactive
}

public enum EmploymentChangeType
{
    Hired,
    Promotion,
    Transfer,
    TitleChange,
    StatusChange,
    Terminated
}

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

public enum RequestStatus
{
    Pending,
    Approved,
    Rejected,
    Cancelled
}

public enum DocumentType
{
    NationalId,
    Passport,
    Contract,
    Certificate,
    Photo,
    Other
}

public enum DocumentLifecycleStatus
{
    Active,
    Expired,
    Superseded
}

public enum CustomFieldType
{
    Text,
    Number,
    Date,
    Boolean,
    Dropdown,
    File,
    EntityRef
}

public enum AssetStatus
{
    Assigned,
    Returned,
    Lost,
    Damaged
}

#endregion

#region Department

/// <summary>
/// Organizational unit for grouping employees with hierarchical support
/// </summary>
public class Department
{
    public int Id { get; set; }
    
    [Required]
    public int CompanyId { get; set; }
    public Company? Company { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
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

#endregion

#region Employee

/// <summary>
/// Core entity representing a person employed by the company
/// </summary>
public class Employee
{
    public int Id { get; set; }
    
    [Required]
    public int CompanyId { get; set; }
    public Company? Company { get; set; }
    
    // Link to User (1:1 mandatory)
    [Required]
    public int UserId { get; set; }
    public User? User { get; set; }
    
    // Employee Identification
    [Required]
    [MaxLength(20)]
    public string EmployeeCode { get; set; } = string.Empty;  // e.g., "EMP-0001"
    
    // Personal Information
    [Required]
    [MaxLength(100)]
    public string FullName { get; set; } = string.Empty;
    
    // Identity - Extended
    [MaxLength(100)]
    public string? FirstNameEn { get; set; }
    [MaxLength(100)]
    public string? LastNameEn { get; set; }
    [MaxLength(100)]
    public string? FirstNameTh { get; set; }
    [MaxLength(100)]
    public string? LastNameTh { get; set; }
    
    [MaxLength(13)]
    public string? ThaiCitizenId { get; set; }
    [MaxLength(50)]
    public string? PassportNumber { get; set; }
    public DateTime? PassportExpiry { get; set; }
    
    [MaxLength(100)]
    public string? Nationality { get; set; } // Expanded from 2
    
    [MaxLength(20)]
    public string? MaritalStatus { get; set; } // Single, Married, etc.
    
    [MaxLength(255)]
    public string? Email { get; set; }  // Mirrors User.Email
    
    [MaxLength(20)]
    public string? Phone { get; set; }
    
    public DateTime? DateOfBirth { get; set; }
    
    [MaxLength(10)]
    public string? Gender { get; set; }  // Male, Female, Other
    
    [MaxLength(500)]
    public string? Address { get; set; } // Acts as Current Address
    
    [MaxLength(500)]
    public string? RegisteredAddress { get; set; }
    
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
    
    public DateTime? LastWorkingDay { get; set; }
    public DateTime? ResignationDate { get; set; }
    [MaxLength(500)]
    public string? ReasonForLeaving { get; set; }
    
    public DateTime? ProbationEndDate { get; set; }
    [MaxLength(20)]
    public string? ProbationStatus { get; set; } // Passed, Extended, Failed
    
    [Required]
    [MaxLength(20)]
    public string EmploymentType { get; set; } = "FullTime";
    
    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Active";
    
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
    public ICollection<EmploymentHistory> EmploymentHistories { get; set; } = new List<EmploymentHistory>();
    public ICollection<Attendance> AttendanceRecords { get; set; } = new List<Attendance>();
    public ICollection<OvertimeRequest> OvertimeRequests { get; set; } = new List<OvertimeRequest>();
    public ICollection<WFHRequest> WFHRequests { get; set; } = new List<WFHRequest>();
    public ICollection<EmployeeCustomValue> CustomValues { get; set; } = new List<EmployeeCustomValue>();
    public ICollection<OnboardingChecklist> Checklists { get; set; } = new List<OnboardingChecklist>();
}

#endregion

#region EmergencyContact

/// <summary>
/// Emergency contact person for an employee
/// </summary>
public class EmergencyContact
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(50)]
    public string Relationship { get; set; } = string.Empty;  // Spouse, Parent, Sibling, etc.
    
    [Required]
    [MaxLength(20)]
    public string Phone { get; set; } = string.Empty;
    
    [MaxLength(20)]
    public string? AlternatePhone { get; set; }
    
    public bool IsPrimary { get; set; } = false;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

#endregion

#region EmployeeDocument

/// <summary>
/// Files attached to employee records
/// </summary>
public class EmployeeDocument
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string DocumentType { get; set; } = "Other";
    
    [Required]
    [MaxLength(200)]
    public string FileName { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(500)]
    public string StorageReference { get; set; } = string.Empty;  // File path or URL
    
    [MaxLength(50)]
    public string? MimeType { get; set; }
    
    public long FileSizeBytes { get; set; }
    
    public DateTime? ExpiryDate { get; set; }  // For documents that expire
    
    [MaxLength(500)]
    public string? Notes { get; set; }
    
    public DateTime UploadedAt { get; set; } = DateTime.UtcNow;
    
    public int UploadedByUserId { get; set; }
    public User? UploadedBy { get; set; }

    public int? DocumentRequirementId { get; set; }
    public DocumentRequirement? DocumentRequirement { get; set; }

    public DocumentLifecycleStatus Status { get; set; } = DocumentLifecycleStatus.Active;
}

#endregion

#region EmploymentHistory

/// <summary>
/// Record of position/department changes
/// </summary>
public class EmploymentHistory
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string ChangeType { get; set; } = "Hired";
    
    [Required]
    public DateTime EffectiveDate { get; set; }
    
    // Previous Values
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
    public User? CreatedBy { get; set; }
}

#endregion

#region WorkSchedule

/// <summary>
/// Definition of working hours
/// </summary>
public class WorkSchedule
{
    public int Id { get; set; }
    
    [Required]
    public int CompanyId { get; set; }
    public Company? Company { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;  // e.g., "Standard 9-6", "Night Shift"
    
    [Required]
    public TimeOnly StartTime { get; set; }  // e.g., 09:00
    
    [Required]
    public TimeOnly EndTime { get; set; }  // e.g., 18:00
    
    public int BreakDurationMinutes { get; set; } = 60;  // Lunch break
    
    public int GracePeriodMinutes { get; set; } = 15;  // Late/early threshold
    
    [Required]
    [MaxLength(50)]
    public string WorkingDays { get; set; } = "Mon,Tue,Wed,Thu,Fri";  // Comma-separated
    
    public bool IsNightShift { get; set; } = false;  // Crosses midnight
    
    public bool IsDefault { get; set; } = false;  // Default schedule for company
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Navigation
    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
}

#endregion

#region Attendance

/// <summary>
/// Daily attendance record
/// </summary>
public class Attendance
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    
    [Required]
    public DateOnly Date { get; set; }
    
    public DateTimeOffset? CheckInTime { get; set; }  // UTC
    
    public DateTimeOffset? CheckOutTime { get; set; }  // UTC
    
    public decimal? WorkedHours { get; set; }  // Calculated, null if incomplete
    
    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Absent";
    
    public int Flags { get; set; } = 0;  // Bitwise AttendanceFlags
    
    [MaxLength(500)]
    public string? Notes { get; set; }
    
    // For HR corrections
    public bool IsManualEntry { get; set; } = false;
    
    public int? ModifiedByUserId { get; set; }
    public User? ModifiedBy { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}

#endregion

#region OvertimeRequest

/// <summary>
/// Request for extra working hours
/// </summary>
public class OvertimeRequest
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    
    [Required]
    public DateOnly OvertimeDate { get; set; }
    
    [Required]
    public decimal ExpectedHours { get; set; }
    
    public decimal? ActualHours { get; set; }
    
    [Required]
    [MaxLength(500)]
    public string Reason { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Pending";
    
    public int? ApproverId { get; set; }
    public Employee? Approver { get; set; }
    
    public DateTime? ApprovedAt { get; set; }
    
    [MaxLength(500)]
    public string? ApproverComments { get; set; }
    
    public DateTime RequestedAt { get; set; } = DateTime.UtcNow;
}

#endregion

#region WFHRequest

/// <summary>
/// Request to work from home
/// </summary>
public class WFHRequest
{
    public int Id { get; set; }
    
    [Required]
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    
    [Required]
    public DateOnly WFHDate { get; set; }
    
    [Required]
    [MaxLength(500)]
    public string Reason { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(20)]
    public string Status { get; set; } = "Pending";
    
    public int? ApproverId { get; set; }
    public Employee? Approver { get; set; }
    
    public DateTime? ApprovedAt { get; set; }
    
    [MaxLength(500)]
    public string? ApproverComments { get; set; }
    
    public DateTime RequestedAt { get; set; } = DateTime.UtcNow;
}

#endregion

#region CustomFields

public class CustomFieldDefinition
{
    public int Id { get; set; }
    [Required]
    public int CompanyId { get; set; }
    public Company? Company { get; set; }
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    [Required]
    [MaxLength(50)]
    public string Key { get; set; } = string.Empty;
    public CustomFieldType FieldType { get; set; }
    public string? Options { get; set; } // JSON list of options
    public bool IsRequired { get; set; }
    [MaxLength(50)]
    public string TargetEntity { get; set; } = "Employee";
    public bool IsActive { get; set; } = true;
}

public class EmployeeCustomValue
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    public int CustomFieldId { get; set; }
    public CustomFieldDefinition? CustomField { get; set; }
    public string? ValueText { get; set; }
    public decimal? ValueNumber { get; set; }
    public DateTime? ValueDate { get; set; }
}

#endregion

#region Checklists

public class OnboardingChecklist
{
    public int Id { get; set; }
    public int CompanyId { get; set; } // Denormalized for query ease and tenant isolation
    public int EmployeeId { get; set; }
    public Employee? Employee { get; set; }
    [Required]
    [MaxLength(100)]
    public string Title { get; set; } = string.Empty;
    [MaxLength(20)]
    public string Status { get; set; } = "Pending";
    public int Progress { get; set; } // 0-100
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
    
    public ICollection<ChecklistItem> Items { get; set; } = new List<ChecklistItem>();
}

public class ChecklistItem
{
    public int Id { get; set; }
    public int ChecklistId { get; set; }
    public OnboardingChecklist? Checklist { get; set; }
    [Required]
    [MaxLength(200)]
    public string Description { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
    public int? CompletedByUserId { get; set; }
    [MaxLength(20)]
    public string? DependencyType { get; set; } // Asset, Document, Access
}

#endregion
