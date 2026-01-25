using System.ComponentModel.DataAnnotations.Schema;

namespace LeaveFlow.Core.Entities.Finance;

public class PaymentVoucherAllocation
{
    public int Id { get; set; }

    public int PaymentVoucherId { get; set; }

    public int BillId { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal AmountAllocated { get; set; } // This is gross allocated (before WHT) or net? Usually Gross allocation to reduce Bill Balance. 
    // Wait, if Bill BalanceDue is reduced by this AmountAllocated. 
    // And this allocation might carry a WHT component.
    // Simpler: AmountAllocated is the reduction in Bill Balance (including WHT part).
    
    // Navigation
    public PaymentVoucher PaymentVoucher { get; set; } = null!;
    public Bill Bill { get; set; } = null!;
}
