using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class FinanceDashboardService : IFinanceDashboardService
{
    private readonly AppDbContext _context;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public FinanceDashboardService(AppDbContext context, ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _companyAccessor = companyAccessor;
    }

    public async Task<FinanceDashboardStatsDto> GetStatsAsync()
    {
        var companyId = _companyAccessor.CompanyId;
        var today = DateTime.UtcNow.Date;

        var stats = new FinanceDashboardStatsDto();

        // AR Stats
        var invoices = await _context.FinanceInvoices
            .Where(i => i.CompanyId == companyId && i.Status != DocumentStatus.Paid && i.Status != DocumentStatus.Cancelled && i.Status != DocumentStatus.Draft)
            .Select(i => new { i.RemainingAmount, i.DueDate })
            .ToListAsync();

        stats.PendingInvoicesCount = invoices.Count;
        stats.PendingInvoicesAmount = invoices.Sum(i => i.RemainingAmount);
        
        var overdueInvoices = invoices.Where(i => i.DueDate < today).ToList();
        stats.OverdueInvoicesCount = overdueInvoices.Count;
        stats.OverdueInvoicesAmount = overdueInvoices.Sum(i => i.RemainingAmount);

        // AP Stats
        var bills = await _context.Bills
            .Where(b => b.CompanyId == companyId && !b.IsDeleted && b.Status != DocumentStatus.Paid && b.Status != DocumentStatus.Cancelled && b.Status != DocumentStatus.Draft)
            .Select(b => new { RemainingAmount = b.BalanceDue, b.DueDate })
            .ToListAsync();

        stats.PendingBillsCount = bills.Count;
        stats.PendingBillsAmount = bills.Sum(b => b.RemainingAmount);

        var overdueBills = bills.Where(b => b.DueDate < today).ToList();
        stats.OverdueBillsCount = overdueBills.Count;
        stats.OverdueBillsAmount = overdueBills.Sum(b => b.RemainingAmount);

        // Approval Queue (Invoices + Vouchers in PendingApproval status)
        var pendingInvoices = await _context.FinanceInvoices
            .CountAsync(i => i.CompanyId == companyId && i.Status == DocumentStatus.PendingApproval);
            
        var pendingVouchers = await _context.PaymentVouchers
            .CountAsync(pv => pv.CompanyId == companyId && !pv.IsDeleted && pv.Status == DocumentStatus.PendingApproval);

        stats.PendingApprovalsCount = pendingInvoices + pendingVouchers;

        // Cash & Bank Balances (Accounts 10xx)
        var bankAccounts = await _context.Accounts
            .Where(a => a.CompanyId == companyId && a.Code.StartsWith("10"))
            .ToListAsync();
            
        var accountIds = bankAccounts.Select(a => a.Id).ToList();
        
        var balances = await _context.JournalEntryLines
            .Where(l => l.Account.CompanyId == companyId && accountIds.Contains(l.AccountId) 
                        && (l.JournalEntry.Status == DocumentStatus.Approved || l.JournalEntry.Status == DocumentStatus.Issued))
            .GroupBy(l => l.AccountId)
            .Select(g => new { 
                AccountId = g.Key, 
                Balance = g.Sum(l => l.Debit - l.Credit) 
            })
            .ToListAsync();

        foreach (var acc in bankAccounts)
        {
            var bal = balances.FirstOrDefault(b => b.AccountId == acc.Id)?.Balance ?? 0;
            // Only show if non-zero or if it's a main account
            if (bal != 0 || acc.Code == "1000" || acc.Code == "1001")
            {
                stats.BankBalances.Add(new AccountBalanceDto 
                { 
                    AccountName = $"{acc.Code} - {acc.Name}",
                    Balance = bal 
                });
            }
        }
        
        // Recent Invoices
        var recentInvoices = await _context.FinanceInvoices
            .Include(i => i.Customer)
            .Where(i => i.CompanyId == companyId && i.Status != DocumentStatus.Draft && i.Status != DocumentStatus.Cancelled)
            .OrderByDescending(i => i.IssueDate)
            .Take(5)
            .ToListAsync();
            
        stats.RecentInvoices = recentInvoices.Select(i => new DashboardInvoiceDto
        {
            Id = i.Id,
            InvoiceNumber = i.InvoiceNumber,
            CustomerName = i.Customer?.CompanyName ?? "Unknown",
            Date = i.IssueDate,
            Amount = i.GrandTotal,
            Status = i.Status.ToString()
        }).ToList();

        return stats;
    }
}
