using System.ComponentModel.DataAnnotations.Schema;

namespace LeaveFlow.Core.Entities.Finance;

/// <summary>
/// Maps a Receipt to one or more Invoices (Partial or Full payment)
/// </summary>
public class ReceiptAllocation
{
    public int Id { get; set; }
    
    public int ReceiptId { get; set; }
    
    public int InvoiceId { get; set; }
    
    /// <summary>Amount from this receipt allocated to this invoice</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal AllocatedAmount { get; set; }
    
    /// <summary>WHT deducted during this payment for this invoice</summary>
    [Column(TypeName = "decimal(18,2)")]
    public decimal WhtDeductedAmount { get; set; }
    
    // Navigation
    public Receipt Receipt { get; set; } = null!;
    public FinanceInvoice Invoice { get; set; } = null!;
}
