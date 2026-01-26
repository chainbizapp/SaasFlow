using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Core.Enums;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class FinanceReportService : IFinanceReportService
{
    private readonly AppDbContext _context;

    public FinanceReportService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<ArAgingReportDto> GetArAgingAsync(int companyId, DateTime asOfDate)
    {
        // 1. Get all invoices issued on or before asOfDate
        var invoices = await _context.FinanceInvoices
            .Include(i => i.Customer)
            .Include(i => i.ReceiptAllocations)
                .ThenInclude(ra => ra.Receipt)
            .Where(i => i.CompanyId == companyId 
                        && i.IssueDate <= asOfDate 
                        && i.Status != DocumentStatus.Draft 
                        && i.Status != DocumentStatus.Cancelled
                        && i.Status != DocumentStatus.Rejected)
            .ToListAsync();

        var report = new ArAgingReportDto
        {
            AsOfDate = asOfDate
        };

        var customerGroups = invoices.GroupBy(i => i.CustomerId);

        foreach (var group in customerGroups)
        {
            var customer = group.First().Customer;
            var item = new ArAgingItemDto
            {
                CustomerId = customer.Id,
                CustomerName = customer.CompanyName
            };

            foreach (var invoice in group)
            {
                // Calculate paid amount as of date
                var paidAtDate = invoice.ReceiptAllocations
                    .Where(ra => ra.Receipt.ReceiptDate <= asOfDate)
                    .Sum(ra => ra.AllocatedAmount + ra.WhtDeductedAmount); 
                    // Note: WHT is considered "paid"/settled for AR balance purposes? 
                    // Yes, GrandTotal includes VAT, WHT is tax credit. 
                    // RemainingAmount = GrandTotal - Paid - WhtDeducted?
                    // In InvoiceService CalculateTotals: 
                    // invoice.RemainingAmount = invoice.GrandTotal - invoice.PaidAmount;
                    // PaidAmount usually tracks Cash + WHT settled. 
                    // Let's assume Allocate amount + WHT is what reduces the balance.

                var remainingAtDate = invoice.GrandTotal - paidAtDate;

                if (remainingAtDate <= 0.01m) continue; // Fully paid

                // Calculate Aging
                var daysOverdue = (asOfDate.Date - invoice.DueDate.Date).Days;

                if (daysOverdue <= 0)
                {
                    item.Current += remainingAtDate;
                }
                else if (daysOverdue <= 30)
                {
                    item.Days1To30 += remainingAtDate;
                }
                else if (daysOverdue <= 60)
                {
                    item.Days31To60 += remainingAtDate;
                }
                else if (daysOverdue <= 90)
                {
                    item.Days61To90 += remainingAtDate;
                }
                else
                {
                    item.DaysOver90 += remainingAtDate;
                }

                item.Total += remainingAtDate;
            }

            if (item.Total > 0)
            {
                report.Items.Add(item);
            }
        }

        // Calculate Report Totals
        report.TotalCurrent = report.Items.Sum(x => x.Current);
        report.Total1To30 = report.Items.Sum(x => x.Days1To30);
        report.Total31To60 = report.Items.Sum(x => x.Days31To60);
        report.Total61To90 = report.Items.Sum(x => x.Days61To90);
        report.TotalOver90 = report.Items.Sum(x => x.DaysOver90);
        report.TotalOutstanding = report.Items.Sum(x => x.Total);

        return report;
    }

    public async Task<ApAgingReportDto> GetApAgingAsync(int companyId, DateTime asOfDate)
    {
        var bills = await _context.Bills
            .Include(b => b.Vendor)
            .Include(b => b.PaymentAllocations)
                .ThenInclude(pa => pa.PaymentVoucher)
            .Where(b => b.CompanyId == companyId 
                        && b.BillDate <= asOfDate 
                        && b.Status != DocumentStatus.Draft 
                        && b.Status != DocumentStatus.Cancelled)
            .ToListAsync();

        var report = new ApAgingReportDto
        {
            AsOfDate = asOfDate
        };

        var vendorGroups = bills.GroupBy(b => b.VendorId);

        foreach (var group in vendorGroups)
        {
            var vendor = group.First().Vendor;
            var item = new ApAgingItemDto
            {
                VendorId = vendor.Id,
                VendorName = vendor.CompanyName,
                VendorCode = vendor.VendorCode
            };

            foreach (var bill in group)
            {
                var paidAtDate = bill.PaymentAllocations
                    .Where(pa => pa.PaymentVoucher.PaymentDate <= asOfDate 
                                 && pa.PaymentVoucher.Status != DocumentStatus.Cancelled)
                    .Sum(pa => pa.AmountAllocated);

                var remainingAtDate = bill.GrandTotal - paidAtDate;

                if (remainingAtDate <= 0.01m) continue;

                var daysOverdue = (asOfDate.Date - bill.DueDate.Date).Days;

                if (daysOverdue <= 0) item.Current += remainingAtDate;
                else if (daysOverdue <= 30) item.Days1To30 += remainingAtDate;
                else if (daysOverdue <= 60) item.Days31To60 += remainingAtDate;
                else if (daysOverdue <= 90) item.Days61To90 += remainingAtDate;
                else item.DaysOver90 += remainingAtDate;

                item.Total += remainingAtDate;
            }

            if (item.Total > 0)
            {
                report.Items.Add(item);
            }
        }

        report.TotalCurrent = report.Items.Sum(x => x.Current);
        report.Total1To30 = report.Items.Sum(x => x.Days1To30);
        report.Total31To60 = report.Items.Sum(x => x.Days31To60);
        report.Total61To90 = report.Items.Sum(x => x.Days61To90);
        report.TotalOver90 = report.Items.Sum(x => x.DaysOver90);
        report.TotalOutstanding = report.Items.Sum(x => x.Total);

        return report;
    }

    public async Task<TrialBalanceReportDto> GetTrialBalanceAsync(int companyId, DateTime asOfDate)
    {
        var lines = await _context.JournalEntryLines
            .Include(l => l.Account)
            .Include(l => l.JournalEntry)
            .Where(l => l.JournalEntry.CompanyId == companyId 
                        && l.JournalEntry.Date <= asOfDate
                        && (l.JournalEntry.Status == DocumentStatus.Approved || l.JournalEntry.Status == DocumentStatus.Issued))
            .ToListAsync();

        var report = new TrialBalanceReportDto
        {
            AsOfDate = asOfDate
        };

        var accountGroups = lines.GroupBy(l => l.AccountId);

        foreach (var group in accountGroups)
        {
            var account = group.First().Account;
            var balance = group.Sum(l => l.Debit - l.Credit);

            if (Math.Abs(balance) <= 0.00m) continue;

            var item = new TrialBalanceItemDto
            {
                AccountId = account.Id,
                AccountCode = account.Code,
                AccountName = account.Name,
                Balance = balance
            };

            if (balance > 0) item.Debit = balance;
            else item.Credit = Math.Abs(balance);

            report.Items.Add(item);
        }

        report.Items = report.Items.OrderBy(x => x.AccountCode).ToList();
        report.TotalDebit = report.Items.Sum(x => x.Debit);
        report.TotalCredit = report.Items.Sum(x => x.Credit);

        return report;
    }

    public async Task<SalesReportDto> GetSalesReportAsync(int companyId, DateTime fromDate, DateTime toDate)
    {
        var invoices = await _context.FinanceInvoices
            .Include(i => i.Customer)
            .Where(i => i.CompanyId == companyId 
                        && i.IssueDate >= fromDate 
                        && i.IssueDate <= toDate 
                        && i.Status != DocumentStatus.Draft 
                        && i.Status != DocumentStatus.Cancelled)
            .OrderBy(i => i.IssueDate)
            .ThenBy(i => i.InvoiceNumber)
            .ToListAsync();

        var report = new SalesReportDto
        {
            FromDate = fromDate,
            ToDate = toDate
        };

        foreach (var inv in invoices)
        {
            var item = new SalesReportItemDto
            {
                Date = inv.IssueDate,
                InvoiceNumber = inv.InvoiceNumber,
                CustomerName = inv.Customer?.CompanyName ?? inv.ContactName ?? "Unknown",
                Reference = inv.ReferenceNo ?? "",
                Subtotal = inv.Subtotal,
                VatAmount = inv.VatAmount,
                WhtAmount = inv.WhtAmount,
                GrandTotal = inv.GrandTotal,
                Status = inv.Status.ToString()
            };
            report.Items.Add(item);
        }

        report.TotalSales = report.Items.Sum(x => x.Subtotal);
        report.TotalVat = report.Items.Sum(x => x.VatAmount);
        report.TotalWht = report.Items.Sum(x => x.WhtAmount);
        report.TotalGrand = report.Items.Sum(x => x.GrandTotal);

        return report;
    }
}
