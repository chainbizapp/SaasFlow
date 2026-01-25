using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Entities;

namespace LeaveFlow.Core.Entities.Finance;

public class Vendor
{
    public int Id { get; set; }

    public int CompanyId { get; set; }

    [StringLength(20)]
    public string? VendorCode { get; set; }

    [StringLength(200)]
    public string CompanyName { get; set; } = string.Empty;

    [StringLength(20)]
    public string? TaxId { get; set; }

    [StringLength(10)]
    public string? BranchNumber { get; set; } // 00000 = HQ

    [StringLength(500)]
    public string Address { get; set; } = string.Empty;

    [StringLength(100)]
    public string? ContactName { get; set; }

    [StringLength(20)]
    public string? ContactPhone { get; set; }

    [StringLength(255)]
    public string? ContactEmail { get; set; }

    [StringLength(100)]
    public string? BankName { get; set; }

    [StringLength(50)]
    public string? BankAccountNumber { get; set; }

    [StringLength(100)]
    public string? BankAccountName { get; set; }

    public WhtType DefaultWhtType { get; set; } = WhtType.None;

    public int PaymentTermsDays { get; set; } = 30;

    public int? DefaultExpenseAccountId { get; set; }

    public bool IsActive { get; set; } = true;
    public bool IsDeleted { get; set; } = false;
    public DateTime? DeletedAt { get; set; }

    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }

    // Navigation
    public Company Company { get; set; } = null!;
    public Account? DefaultExpenseAccount { get; set; }
    public User CreatedBy { get; set; } = null!;
    public User? UpdatedBy { get; set; }
}
