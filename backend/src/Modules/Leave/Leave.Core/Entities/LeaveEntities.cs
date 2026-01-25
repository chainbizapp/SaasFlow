using BuildingBlocks.Core.Interfaces;
using System.ComponentModel.DataAnnotations;

namespace Leave.Core.Entities;

public class LeaveTypeDefinition : IMultiTenant
{
    public int Id { get; set; }
    
    [Required]
    public int TenantId { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(500)]
    public string? Description { get; set; }
    
    public int DefaultDays { get; set; }
    
    public bool IsActive { get; set; } = true;
}

public class LeaveBalance : IMultiTenant
{
    public int Id { get; set; }
    
    [Required]
    public int TenantId { get; set; }
    
    public int UserId { get; set; }
    // User is in another module. We just keep the ID.
    // However, for navigation, we might need a DTO or a shared kernel User reference if we want EF to load it.
    // For Modular Monolith with separate contexts, we can't have navigation properties across contexts easily.
    // We will store UserId and fetch User separately if needed, or duplicate a basic User projection.
    // For now, let's keep it as ID only.
    
    public int LeaveTypeId { get; set; }
    public LeaveTypeDefinition? LeaveType { get; set; }
    
    public int TotalDays { get; set; }
    public int UsedDays { get; set; }
    
    public int RemainingDays => TotalDays - UsedDays;
}

public class LeaveRequest : IMultiTenant
{
    public int Id { get; set; }
    
    [Required]
    public int TenantId { get; set; }
    
    public int UserId { get; set; }
    
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    
    public int LeaveTypeId { get; set; }
    public LeaveTypeDefinition? LeaveType { get; set; }
    
    [MaxLength(500)]
    public string? Reason { get; set; }
    
    [Required]
    public string Status { get; set; } = "Pending";
    
    public bool IsHalfDay { get; set; }
    public string? HalfDaySession { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
