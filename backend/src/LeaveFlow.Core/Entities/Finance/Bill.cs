using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Entities;

namespace LeaveFlow.Core.Entities.Finance;

public class Bill
{
    public int Id { get; set; }

    public int CompanyId { get; set; }

    [StringLength(20)]
    public string BillNumber { get; set; } = string.Empty;

    public int VendorId { get; set; }

    [StringLength(50)]
    public string? VendorInvoiceNumber { get; set; }

    public DateTime BillDate { get; set; }
    public DateTime DueDate { get; set; }

    public VatMode VatMode { get; set; } = VatMode.Exclusive;

    [StringLength(3)]
    public string Currency { get; set; } = "THB";

    [Column(TypeName = "decimal(18,2)")]
    public decimal Subtotal { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal VatAmount { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal WhtAmount { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal GrandTotal { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal AmountPaid { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal BalanceDue { get; set; }

    public DocumentStatus Status { get; set; } = DocumentStatus.Draft;

    [StringLength(2000)]
    public string? Notes { get; set; }

    // public int? JournalEntryId { get; set; } // TODO: Implement GL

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
    public User CreatedBy { get; set; } = null!;
    public User? UpdatedBy { get; set; }
    public User? ApprovedBy { get; set; }
    
    public ICollection<BillLineItem> LineItems { get; set; } = new List<BillLineItem>();
    public ICollection<PaymentVoucherAllocation> PaymentAllocations { get; set; } = new List<PaymentVoucherAllocation>();
}
