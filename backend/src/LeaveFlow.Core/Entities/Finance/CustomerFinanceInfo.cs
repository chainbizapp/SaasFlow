using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeaveFlow.Core.Entities.Sales;

namespace LeaveFlow.Core.Entities.Finance;

public class CustomerFinanceInfo
{
    public int Id { get; set; }

    public int CustomerId { get; set; }
    
    public int PaymentTermsDays { get; set; } = 30;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal CreditLimit { get; set; }
    
    public int? DefaultRevenueAccountId { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Navigation
    public Customer Customer { get; set; } = null!;
    public Account? DefaultRevenueAccount { get; set; }
}
