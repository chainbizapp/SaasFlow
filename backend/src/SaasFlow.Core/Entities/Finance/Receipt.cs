using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Entities.Finance;

public class Receipt
{
    public int Id { get; set; }
    
    public int CompanyId { get; set; }
    
    /// <summary>Receipt Number (e.g. RCP-2026-0001)</summary>
    [Required]
    [MaxLength(20)]
    public string ReceiptNumber { get; set; } = string.Empty;
    
    public DateTime ReceiptDate { get; set; }
    
    [MaxLength(500)]
    public string? ReferenceNo { get; set; } // Cheque No, Transfer Ref
    
    public PaymentMethod PaymentMethod { get; set; }

    [MaxLength(100)]
    public string? BankName { get; set; }

    [MaxLength(100)]
    public string? BankBranch { get; set; }

    public DateTime? ChequeDate { get; set; }
    
    [MaxLength(1000)]
    public string? Notes { get; set; }
    
    /// <summary>Total amount received</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalReceivedAmount { get; set; }
    
    // Status (Usually Issued immediately, but can be Cancelled)
    public DocumentStatus Status { get; set; } = DocumentStatus.Issued;
    
    // Audit
    public int CreatedById { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int? UpdatedById { get; set; }
    public DateTime? UpdatedAt { get; set; }
    
    // Navigation
    public Company Company { get; set; } = null!;
    public User CreatedBy { get; set; } = null!;
    public User? UpdatedBy { get; set; }
    
    public ICollection<ReceiptAllocation> Allocations { get; set; } = new List<ReceiptAllocation>();
}
