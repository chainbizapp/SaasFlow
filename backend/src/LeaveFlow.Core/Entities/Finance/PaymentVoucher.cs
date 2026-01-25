using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Entities;

namespace LeaveFlow.Core.Entities.Finance;

public class PaymentVoucher
{
    public int Id { get; set; }

    public int CompanyId { get; set; }

    [StringLength(20)]
    public string VoucherNumber { get; set; } = string.Empty;

    public int VendorId { get; set; }

    public DateTime PaymentDate { get; set; }

    public PaymentMethod PaymentMethod { get; set; }

    [StringLength(100)]
    public string? ReferenceNumber { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal GrossAmount { get; set; } // Total amount of bills paid

    [Column(TypeName = "decimal(18,2)")]
    public decimal WhtAmount { get; set; } // Total WHT withheld

    [Column(TypeName = "decimal(18,2)")]
    public decimal NetAmount { get; set; } // Actual money out (Gross - WHT)

    public DocumentStatus Status { get; set; } = DocumentStatus.Draft;

    [StringLength(2000)]
    public string? Notes { get; set; }

    // public int? JournalEntryId { get; set; } // TODO: Implement GL
    
    public int? BankAccountId { get; set; }

    public bool IsDeleted { get; set; } = false;
    public DateTime? DeletedAt { get; set; }

    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    public int? ApprovedById { get; set; }

    // Navigation
    public Company Company { get; set; } = null!;
    public Vendor Vendor { get; set; } = null!;
    // public JournalEntry? JournalEntry { get; set; } // TODO: Implement GL
    public Account? BankAccount { get; set; }
    public User CreatedBy { get; set; } = null!;
    public User? UpdatedBy { get; set; }
    public User? ApprovedBy { get; set; }

    public ICollection<PaymentVoucherAllocation> Allocations { get; set; } = new List<PaymentVoucherAllocation>();
}
