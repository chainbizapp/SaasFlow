namespace LeaveFlow.Core.DTOs.Finance;

public class FinanceDashboardStatsDto
{
    // Accounts Receivable
    public int PendingInvoicesCount { get; set; }
    public decimal PendingInvoicesAmount { get; set; }
    public int OverdueInvoicesCount { get; set; }
    public decimal OverdueInvoicesAmount { get; set; }
    
    // Accounts Payable
    public int PendingBillsCount { get; set; }
    public decimal PendingBillsAmount { get; set; }
    public int OverdueBillsCount { get; set; }
    public decimal OverdueBillsAmount { get; set; }
    
    // Approval Queue
    public int PendingApprovalsCount { get; set; }
}
