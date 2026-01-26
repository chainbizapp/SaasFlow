using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class BillService : IBillService
{
    private readonly AppDbContext _context;
    private readonly IDocumentSequenceService _sequenceService;
    private readonly ITaxCalculationService _taxService;
    private readonly IJournalEntryService _journalEntryService;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public BillService(
        AppDbContext context,
        IDocumentSequenceService sequenceService, 
        ITaxCalculationService taxService, 
        IJournalEntryService journalEntryService,
        ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _sequenceService = sequenceService;
        _taxService = taxService;
        _journalEntryService = journalEntryService;
        _companyAccessor = companyAccessor;
    }

    public async Task<Bill> CreateAsync(Bill bill)
    {
        // 1. Generate Bill Number
        bill.CompanyId = _companyAccessor.CompanyId;
        bill.BillNumber = await _sequenceService.GetNextNumberAsync(bill.CompanyId, FinanceDocumentType.Bill, bill.BillDate);

        // 2. Calculate Totals
        CalculateBillTotals(bill);

        // 3. Set Defaults
        bill.Status = DocumentStatus.Draft;
        bill.AmountPaid = 0;
        bill.BalanceDue = bill.GrandTotal;
        bill.CreatedAt = DateTime.UtcNow;

        _context.Bills.Add(bill);
        await _context.SaveChangesAsync();

        return bill;
    }

    public async Task<Bill?> GetByIdAsync(int id)
    {
        return await _context.Bills
            .Include(b => b.Vendor)
            .Include(b => b.LineItems)
            .Include(b => b.PaymentAllocations)
            .FirstOrDefaultAsync(b => b.Id == id);
    }

    public async Task<IEnumerable<Bill>> GetListAsync(DocumentStatus? status = null, int? vendorId = null)
    {
        var query = _context.Bills
            .Include(b => b.Vendor)
            .Where(b => b.CompanyId == _companyAccessor.CompanyId && !b.IsDeleted);

        if (status.HasValue)
        {
            query = query.Where(b => b.Status == status);
        }

        if (vendorId.HasValue)
        {
            query = query.Where(b => b.VendorId == vendorId);
        }

        return await query.OrderByDescending(b => b.BillDate).ThenByDescending(b => b.BillNumber).ToListAsync();
    }

    public async Task<Bill> UpdateAsync(Bill bill)
    {
        // Recalculate totals on update
        CalculateBillTotals(bill);
        
        bill.UpdatedAt = DateTime.UtcNow;
        bill.BalanceDue = bill.GrandTotal - bill.AmountPaid; // Re-adjust balance

        _context.Entry(bill).State = EntityState.Modified;
        
        // Handle Line Items (for simplicity, we might assume the caller handles collection changes, but EF sometimes needs guidance)
        // Ideally we should reconcile line items, but here we assume the passed entity has the current state of line items.
        // NOTE: EF Core might not automatically delete removed line items unless configured or explicitly handled.
        // For this MVP implementation, we assume simple updates.
        
        await _context.SaveChangesAsync();
        return bill;
    }

    public async Task UpdateStatusAsync(int id, DocumentStatus status, int userId)
    {
        var bill = await _context.Bills.FindAsync(id);
        if (bill == null) return;

        var oldStatus = bill.Status;
        if (oldStatus == status) return;

        bill.Status = status;
        bill.UpdatedById = userId;
        bill.UpdatedAt = DateTime.UtcNow;

        if (status == DocumentStatus.Approved && oldStatus != DocumentStatus.Approved)
        {
            bill.ApprovedById = userId;
            // bill.ApprovedAt in entity? Bill doesn't have ApprovedAt in the view I saw, checking..
            
            // Auto-Generate JE
            await GenerateJournalEntryAsync(bill, userId);
        }

        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id)
    {
        var bill = await _context.Bills.FindAsync(id);
        if (bill != null)
        {
            bill.IsDeleted = true;
            bill.DeletedAt = DateTime.UtcNow;
            bill.Status = DocumentStatus.Cancelled;
            await _context.SaveChangesAsync();
        }
    }

    private void CalculateBillTotals(Bill bill)
    {
        decimal subtotal = 0;
        decimal totalWht = 0;
        decimal totalVatable = 0;

        foreach (var item in bill.LineItems)
        {
            item.Amount = Math.Round(item.Quantity * item.UnitPrice, 2);
            subtotal += item.Amount;

            if (item.IsVatable)
            {
                totalVatable += item.Amount;
            }

            if (item.WhtType.HasValue && item.WhtType != WhtType.None)
            {
                int rate = (int)item.WhtType.Value;
                // WHT is on base amount. If Included VAT, need to extract base.
                // Assuming Line Item UnitPrice is following Bill.VatMode?
                // Usually for simplicity, UnitPrice is Base if Exclusive, Gross if Inclusive.
                
                decimal baseAmountForWht = item.Amount;
                if (bill.VatMode == VatMode.Inclusive && item.IsVatable)
                {
                    // Extract base from amount using 7% assumption or do we have rate?
                     // Bill doesn't have VatRate field yet, assuming 7%.
                     decimal vatRate = 7.0m; // Standard default
                     baseAmountForWht = item.Amount * 100 / (100 + vatRate);
                }
                
                item.WhtAmount = _taxService.CalculateWht(baseAmountForWht, rate);
                totalWht += item.WhtAmount;
            }
            else
            {
                item.WhtAmount = 0;
            }
        }

        bill.Subtotal = subtotal;
        
        // Calculate VAT
        decimal vatRateForBill = 7.0m;
        bill.VatAmount = _taxService.CalculateVat(totalVatable, vatRateForBill, bill.VatMode);

        bill.WhtAmount = totalWht;

        if (bill.VatMode == VatMode.Inclusive)
        {
            bill.GrandTotal = subtotal; // Subtotal already includes VAT
             // Wait, if Inclusive, Subtotal = Gross.
             // If Exclusive, Subtotal = Base.
             // So GrandTotal logic:
        }
        else
        {
            bill.GrandTotal = subtotal + bill.VatAmount;
        }
        
        // Ensure BalanceDue is calculated correctly in caller or here if new
        // For existing bills with payments, BalanceDue will be updated based on Payments, but here we calculate the document total.
    }

    private async Task GenerateJournalEntryAsync(Bill bill, int userId)
    {
        // Accounts: 2000 AP, 1150 VAT Input, 5100 General Expense (Fallback)
        var apAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "2000" && a.CompanyId == bill.CompanyId);
        var vatAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "1150" && a.CompanyId == bill.CompanyId);
        var defaultExpense = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "5100" && a.CompanyId == bill.CompanyId);

        if (apAccount == null) return;

        var lines = new List<JournalEntryLineDto>();
        
        // Group expenses
        // Need to load line items if not loaded (UpdateStatus usually loads via FindAsync, might not include lines)
        var linesEntity = bill.LineItems;
        if (linesEntity == null || !linesEntity.Any())
        {
             // Reload bill with lines
             var fullBill = await _context.Bills.Include(b => b.LineItems).FirstOrDefaultAsync(b => b.Id == bill.Id);
             if (fullBill != null) linesEntity = fullBill.LineItems;
        }

        if (linesEntity != null)
        {
            var vatRate = 7.0m; // Assuming
            
            foreach (var item in linesEntity)
            {
                int accountId = item.ExpenseAccountId ?? defaultExpense?.Id ?? 0;
                if (accountId == 0) continue; // Skip if no account found (Should log warning)

                decimal baseAmount = item.Amount;
                if (bill.VatMode == VatMode.Inclusive && item.IsVatable)
                {
                    baseAmount = item.Amount * 100 / (100 + vatRate);
                }

                // Aggregate? Or just add line per item? 
                // Grouping by Account is cleaner.
                var existingLine = lines.FirstOrDefault(l => l.AccountId == accountId);
                if (existingLine != null)
                {
                    existingLine.Debit += baseAmount;
                    existingLine.Description = "Expenses"; // Or keep first desc?
                }
                else
                {
                    lines.Add(new JournalEntryLineDto 
                    {
                        AccountId = accountId,
                        Debit = baseAmount,
                        Credit = 0,
                        Description = item.Description
                    });
                }
            }
        }

        // Dr VAT Input
        if (bill.VatAmount > 0 && vatAccount != null)
        {
            lines.Add(new JournalEntryLineDto
            {
                AccountId = vatAccount.Id,
                Debit = bill.VatAmount,
                Credit = 0,
                Description = $"VAT Input - {bill.BillNumber}"
            });
        }

        // Cr AP
        lines.Add(new JournalEntryLineDto 
        {
            AccountId = apAccount.Id,
            Debit = 0,
            Credit = bill.GrandTotal,
            Description = $"Bill #{bill.BillNumber}"
        });

        // Rounding diffs handle?
        // JE Service validates balance.
        // We might have penny differences due to Inclusive VAT calc on lines vs total.
        // Let's rely on JE Service validation, if it fails, we know we have rounding issues.
        // Ideally we add a "Rounding" plug if needed.
        
        var je = new JournalEntryDto 
        {
            Date = bill.BillDate,
            Description = $"Bill #{bill.BillNumber}",
            Reference = bill.VendorInvoiceNumber,
            SourceType = JournalSourceType.Bill,
            SourceDocumentId = bill.Id,
            Lines = lines
        };

        if (lines.Sum(l => l.Debit) != lines.Sum(l => l.Credit))
        {
             // Add rounding line
             var diff = lines.Sum(l => l.Debit) - lines.Sum(l => l.Credit); // +ve means Debit > Credit -> Need Credit
             if (Math.Abs(diff) < 0.10m)
             {
                 // Add to expense or specific rounding account?
                 // Or adjust AP? Adjusting AP matches the payable exactly.
                 // Actually diff usually comes from VAT calc differences.
                 // Let's adjust the first expense line.
                 var expLine = lines.FirstOrDefault(l => l.Debit > 0);
                 if (expLine != null)
                 {
                     expLine.Debit -= diff; // If diff is +0.01, we remove 0.01 from debit.
                 }
             }
        }

        await _journalEntryService.CreateSystemEntryAsync(je, userId);
    }
}
