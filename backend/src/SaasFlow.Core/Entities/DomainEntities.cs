using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities;

public class Company
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(50)]
    public string? TaxId { get; set; }

    [MaxLength(500)]
    public string? Address { get; set; }
    
    [MaxLength(100)]
    public string? ContactName { get; set; }
    
    [MaxLength(50)]
    public string? Phone { get; set; }
    
    [MaxLength(2000)]
    public string? Description { get; set; }
    
    [MaxLength(500)]
    public string? LogoUrl { get; set; }
    
    [MaxLength(500)]
    public string? SignatureUrl { get; set; }

    [MaxLength(2000)]
    public string? DefaultInvoiceNotes { get; set; }

    [MaxLength(2000)]
    public string? DefaultQuotationTerms { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public bool IsActive { get; set; } = true;
    
    // HR Settings
    [MaxLength(10)]
    public string EmployeeIdPrefix { get; set; } = "EMP";
    
    public int LastEmployeeNumber { get; set; } = 0;
    
    [MaxLength(50)]
    public string Timezone { get; set; } = "Asia/Bangkok";  // IANA timezone
    
    // Navigation - Existing
    public ICollection<User> Users { get; set; } = new List<User>();
    public ICollection<Invitation> Invitations { get; set; } = new List<Invitation>();
    public ICollection<LeaveTypeDefinition> LeaveTypes { get; set; } = new List<LeaveTypeDefinition>();
    
    // Navigation - HR
    public ICollection<Department> Departments { get; set; } = new List<Department>();
    public ICollection<Employee> Employees { get; set; } = new List<Employee>();
    public ICollection<WorkSchedule> WorkSchedules { get; set; } = new List<WorkSchedule>();
    public ICollection<TaskTracking.TaskBoard> TaskBoards { get; set; } = new List<TaskTracking.TaskBoard>();
}

public class User
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    public string Email { get; set; } = string.Empty;
    
    [Required]
    public string PasswordHash { get; set; } = string.Empty;
    
    public int CompanyId { get; set; }
    public Company? Company { get; set; }
    
    [Required]
    [MaxLength(20)]
    public string Role { get; set; } = "Employee";
    
    [Required]
    [MaxLength(100)]
    public string FullName { get; set; } = string.Empty;
    
    [MaxLength(50)]
    public string? JobTitle { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Email verification
    public bool IsEmailVerified { get; set; } = false;
    public string? EmailVerificationToken { get; set; }
    public DateTime? EmailVerificationTokenExpiry { get; set; }

    public ICollection<LeaveBalance> LeaveBalances { get; set; } = new List<LeaveBalance>();
    public ICollection<LeaveRequest> LeaveRequests { get; set; } = new List<LeaveRequest>();

    public int? ApproverId { get; set; }
    public User? Approver { get; set; }
    
    // HR Employee link (1:1)
    public int? EmployeeId { get; set; }
    public Employee? Employee { get; set; }

    [MaxLength(50)]
    public string? TaskNickName { get; set; }
}

public class LeaveBalance
{
    public int Id { get; set; }
    
    public int UserId { get; set; }
    public User? User { get; set; }
    
    public int LeaveTypeId { get; set; }
    public LeaveTypeDefinition? LeaveType { get; set; }
    
    public int TotalDays { get; set; }
    public int UsedDays { get; set; }
    
    // Calculated property
    public int RemainingDays => TotalDays - UsedDays;
}

public class LeaveRequest
{
    public int Id { get; set; }
    
    public int UserId { get; set; }
    public User? User { get; set; }
    
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    
    public int LeaveTypeId { get; set; }
    public LeaveTypeDefinition? LeaveType { get; set; }
    
    [MaxLength(500)]
    public string? Reason { get; set; }
    
    [Required]
    public string Status { get; set; } = "Pending"; // Pending, Approved, Rejected
    
    public bool IsHalfDay { get; set; }
    public string? HalfDaySession { get; set; } // "AM" or "PM"
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
