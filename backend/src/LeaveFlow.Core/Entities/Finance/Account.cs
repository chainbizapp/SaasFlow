using System.ComponentModel.DataAnnotations;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Entities.Finance;

/// <summary>
/// Chart of Accounts entry - represents a GL account for financial transactions
/// </summary>
public class Account
{
    public int Id { get; set; }
    
    /// <summary>Tenant isolation</summary>
    public int CompanyId { get; set; }
    
    /// <summary>Account code (e.g., "1100", "4100")</summary>
    [Required]
    [MaxLength(20)]
    public string Code { get; set; } = string.Empty;
    
    /// <summary>Account name in English</summary>
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;
    
    /// <summary>Account name in Thai</summary>
    [MaxLength(200)]
    public string? NameTh { get; set; }
    
    /// <summary>Account classification type</summary>
    public AccountType AccountType { get; set; }
    
    /// <summary>Parent account ID for hierarchical structure</summary>
    public int? ParentId { get; set; }
    
    /// <summary>Whether the account is active</summary>
    public bool IsActive { get; set; } = true;
    
    /// <summary>System accounts cannot be deleted</summary>
    public bool IsSystemAccount { get; set; } = false;

    /// <summary>Hierarchy level (1=Root)</summary>
    public int Level { get; set; } = 1;
    
    // Audit
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public Company Company { get; set; } = null!;
    public Account? Parent { get; set; }
    public ICollection<Account> Children { get; set; } = new List<Account>();
}
