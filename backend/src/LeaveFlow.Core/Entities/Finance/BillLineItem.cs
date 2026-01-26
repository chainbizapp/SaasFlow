using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Entities.Finance;

public class BillLineItem
{
    public int Id { get; set; }

    public int BillId { get; set; }

    public int SortOrder { get; set; }

    [StringLength(500)]
    public string Description { get; set; } = string.Empty;

    [Column(TypeName = "decimal(18,4)")]
    public decimal Quantity { get; set; }

    [StringLength(50)]
    public string? Unit { get; set; }

    [Column(TypeName = "decimal(18,4)")]
    public decimal UnitPrice { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal Amount { get; set; } // Qty * Price

    public bool IsVatable { get; set; } = true;

    public WhtType? WhtType { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal WhtAmount { get; set; }

    public int? ExpenseAccountId { get; set; }

    // Navigation
    public Bill Bill { get; set; } = null!;
    public Account? ExpenseAccount { get; set; }
}
