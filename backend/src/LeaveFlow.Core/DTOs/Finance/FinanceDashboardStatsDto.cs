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

    // Cash & Bank
    public List<AccountBalanceDto> BankBalances { get; set; } = new();

    // Recent Activity
    public List<DashboardInvoiceDto> RecentInvoices { get; set; } = new();
}

public class AccountBalanceDto
{
    public string AccountName { get; set; } = string.Empty;
    public decimal Balance { get; set; }
}

public class DashboardInvoiceDto
{
    public int Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public string CustomerName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public decimal Amount { get; set; }
    public string Status { get; set; } = string.Empty;
}
