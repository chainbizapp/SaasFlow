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

        return stats;
    }
}
