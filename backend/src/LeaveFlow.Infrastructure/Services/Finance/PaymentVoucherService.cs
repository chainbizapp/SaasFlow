using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class PaymentVoucherService : IPaymentVoucherService
{
    private readonly AppDbContext _context;
    private readonly IDocumentSequenceService _sequenceService;
    private readonly IJournalEntryService _journalEntryService;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public PaymentVoucherService(
        AppDbContext context,
        IDocumentSequenceService sequenceService,
        IJournalEntryService journalEntryService,
        ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _sequenceService = sequenceService;
        _journalEntryService = journalEntryService;
        _companyAccessor = companyAccessor;
    }

    public async Task<PaymentVoucher> CreateAsync(PaymentVoucher voucher)
    {
        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            // 1. Generate Voucher Number
            voucher.CompanyId = _companyAccessor.CompanyId;
            voucher.VoucherNumber = await _sequenceService.GetNextNumberAsync(voucher.CompanyId, FinanceDocumentType.PaymentVoucher, voucher.PaymentDate);

            voucher.CreatedAt = DateTime.UtcNow;
            voucher.Status = DocumentStatus.Draft; // Or Paid if immediate? Usually Draft/Approved workflow. Let's say Draft.
            // If Draft, do we update Bills immediately? 
            // Usually, only "Start" or "Approved" affects Bills.
            // But for MVP simplicity, let's assume creation "Books" it, or we wait for Approval.
            // FinanceInvoice/Receipt logic: Receipt creation immediately updated Invoice?
            // Let's check ReceiptService to match pattern.
            
            // Assuming immediate effect for MVP unless strict workflow required.
            // But actually, if it's Draft, it shouldn't reduce Balance.
            // However, ReceiptService (Phase 4) updated Invoice Balance immediately upon creation.
            // I will follow that pattern for consistency.
            
            decimal totalAllocated = 0;

            foreach (var allocation in voucher.Allocations)
            {
                var bill = await _context.Bills.FindAsync(allocation.BillId);
                if (bill == null) throw new Exception($"Bill {allocation.BillId} not found");

                if (allocation.AmountAllocated > bill.BalanceDue)
                {
                   // Create Exception or just cap it? Throwing is safer.
                   throw new InvalidOperationException($"Allocation amount {allocation.AmountAllocated} exceeds bill balance {bill.BalanceDue} for Bill {bill.BillNumber}");
                }

                bill.AmountPaid += allocation.AmountAllocated;
                bill.BalanceDue = bill.GrandTotal - bill.AmountPaid;
                
                if (bill.BalanceDue <= 0.01m) // Tolerance
                {
                    bill.Status = DocumentStatus.Paid;
                    bill.BalanceDue = 0;
                }
                else
                {
                    bill.Status = DocumentStatus.PartiallyPaid;
                }
                
                totalAllocated += allocation.AmountAllocated;
            }

            voucher.GrossAmount = totalAllocated;
            // voucher.WhtAmount should be provided by frontend/caller logic or calculated. We accept what's passed.
            voucher.NetAmount = voucher.GrossAmount - voucher.WhtAmount;

            _context.PaymentVouchers.Add(voucher);
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return voucher;
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    public async Task<PaymentVoucher?> GetByIdAsync(int id)
    {
        return await _context.PaymentVouchers
            .Include(pv => pv.Vendor)
            .Include(pv => pv.BankAccount)
            .Include(pv => pv.Allocations)
                .ThenInclude(pva => pva.Bill)
            .FirstOrDefaultAsync(pv => pv.Id == id);
    }

    public async Task<IEnumerable<PaymentVoucher>> GetListAsync(DocumentStatus? status = null, int? vendorId = null)
    {
        var query = _context.PaymentVouchers
            .Include(pv => pv.Vendor)
            .Where(pv => pv.CompanyId == _companyAccessor.CompanyId && !pv.IsDeleted);

        if (status.HasValue)
        {
            query = query.Where(pv => pv.Status == status);
        }

        if (vendorId.HasValue)
        {
            query = query.Where(pv => pv.VendorId == vendorId);
        }

        return await query.OrderByDescending(pv => pv.PaymentDate).ThenByDescending(pv => pv.VoucherNumber).ToListAsync();
    }

    public async Task<PaymentVoucher> UpdateAsync(PaymentVoucher voucher)
    {
        // Complex to update if allocations change (need to revert bill balances).
        // For MVP, blocking update of Allocations if already saved?
        // Or handle full revert and re-apply.
        // Let's implement full revert and re-apply logic for correctness.
        
        // 1. Get existing
        var existing = await _context.PaymentVouchers
            .Include(pv => pv.Allocations)
            .FirstOrDefaultAsync(pv => pv.Id == voucher.Id);
            
        if (existing == null) throw new Exception("Payment Voucher not found");

        // 2. Revert effects on Bills
        foreach (var oldAlloc in existing.Allocations)
        {
            var bill = await _context.Bills.FindAsync(oldAlloc.BillId);
            if (bill != null)
            {
                bill.AmountPaid -= oldAlloc.AmountAllocated;
                bill.BalanceDue = bill.GrandTotal - bill.AmountPaid;
                if (bill.BalanceDue > 0)
                {
                    if (bill.AmountPaid <= 0) bill.Status = DocumentStatus.Issued; // Or approved?
                    else bill.Status = DocumentStatus.PartiallyPaid;
                }
            }
        }
        
        _context.PaymentVoucherAllocations.RemoveRange(existing.Allocations); // Remove old allocations

        // 3. Apply new allocations
        // Copy props
        existing.PaymentDate = voucher.PaymentDate;
        existing.VendorId = voucher.VendorId;
        existing.PaymentMethod = voucher.PaymentMethod;
        existing.ReferenceNumber = voucher.ReferenceNumber;
        existing.Notes = voucher.Notes;
        existing.BankAccountId = voucher.BankAccountId;
        existing.WhtAmount = voucher.WhtAmount;
        existing.UpdatedAt = DateTime.UtcNow;

        decimal totalAllocated = 0;
        foreach (var newAlloc in voucher.Allocations)
        {
            var bill = await _context.Bills.FindAsync(newAlloc.BillId);
             if (bill == null) throw new Exception($"Bill {newAlloc.BillId} not found");

             // Check balance (need to be careful - we just reverted so balance should be restored.
             // But if concurrency... assuming simple lock or single user)
             
             if (newAlloc.AmountAllocated > bill.BalanceDue)
             {
                  throw new InvalidOperationException($"Allocation amount {newAlloc.AmountAllocated} exceeds bill balance {bill.BalanceDue}");
             }

             bill.AmountPaid += newAlloc.AmountAllocated;
             bill.BalanceDue = bill.GrandTotal - bill.AmountPaid;
             if (bill.BalanceDue <= 0.01m)
             {
                 bill.Status = DocumentStatus.Paid;
                 bill.BalanceDue = 0;
             }
             else
             {
                 bill.Status = DocumentStatus.PartiallyPaid;
             }
             
             totalAllocated += newAlloc.AmountAllocated;
             
             // Add new allocation entity
             existing.Allocations.Add(new PaymentVoucherAllocation 
             {
                 BillId = newAlloc.BillId,
                 AmountAllocated = newAlloc.AmountAllocated
             });
        }
        
        existing.GrossAmount = totalAllocated;
        existing.NetAmount = existing.GrossAmount - existing.WhtAmount;

        await _context.SaveChangesAsync();
        return existing;
    }

    public async Task UpdateStatusAsync(int id, DocumentStatus status, int userId)
    {
        var voucher = await _context.PaymentVouchers
            .Include(pv => pv.Allocations)
            .FirstOrDefaultAsync(pv => pv.Id == id);

        if (voucher == null) return;
        if (voucher.Status == status) return;

        // If cancelling, revert balances
        if (status == DocumentStatus.Cancelled && voucher.Status != DocumentStatus.Cancelled)
        {
             foreach (var alloc in voucher.Allocations)
             {
                 var bill = await _context.Bills.FindAsync(alloc.BillId);
                 if (bill != null)
                 {
                     bill.AmountPaid -= alloc.AmountAllocated;
                     bill.BalanceDue = bill.GrandTotal - bill.AmountPaid;
                     
                     // Reset status based on new balance
                     if (bill.AmountPaid <= 0) 
                         bill.Status = DocumentStatus.Issued; // Or approved
                     else 
                         bill.Status = DocumentStatus.PartiallyPaid;
                 }
             }
        }

        voucher.Status = status;
        voucher.UpdatedById = userId;
        voucher.UpdatedAt = DateTime.UtcNow;

        if (status == DocumentStatus.Paid || status == DocumentStatus.Approved) // Approved usually means ready to pay, Paid means paid. Let's use Paid for JE.
        {
            // If strictly Paid triggers movement.
            // Check if already posted?
             if (status == DocumentStatus.Paid)
             {
                 await GenerateJournalEntryAsync(voucher, userId);
             }
        }

        await _context.SaveChangesAsync();
    }

    private async Task GenerateJournalEntryAsync(PaymentVoucher voucher, int userId)
    {
        // 2000 AP, 1001 Bank, 2300 WHT Payable
        var apAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "2000" && a.CompanyId == voucher.CompanyId);
        var bankAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "1001" && a.CompanyId == voucher.CompanyId);
        var whtPayableAccount = await _context.Accounts.FirstOrDefaultAsync(a => a.Code == "2300" && a.CompanyId == voucher.CompanyId);

        if (apAccount == null || bankAccount == null) return;

        var lines = new List<JournalEntryLineDto>();

        // Dr AP (Gross)
        lines.Add(new JournalEntryLineDto
        {
            AccountId = apAccount.Id,
            Debit = voucher.GrossAmount,
            Credit = 0,
            Description = $"Payment Voucher #{voucher.VoucherNumber}"
        });

        // Cr Bank (Net)
        lines.Add(new JournalEntryLineDto
        {
            AccountId = bankAccount.Id,
            Debit = 0,
            Credit = voucher.NetAmount,
            Description = $"Payment"
        });

        // Cr WHT Payable
        if (voucher.WhtAmount > 0 && whtPayableAccount != null)
        {
            lines.Add(new JournalEntryLineDto
            {
                AccountId = whtPayableAccount.Id,
                Debit = 0,
                Credit = voucher.WhtAmount,
                Description = $"WHT Deducted - {voucher.VoucherNumber}"
            });
        }

        var je = new JournalEntryDto
        {
            Date = voucher.PaymentDate,
            Description = $"Payment #{voucher.VoucherNumber} to {voucher.Vendor?.CompanyName}",
            Reference = voucher.ReferenceNumber,
            SourceType = JournalSourceType.PaymentVoucher,
            SourceDocumentId = voucher.Id,
            Lines = lines
        };
        
        await _journalEntryService.CreateSystemEntryAsync(je, userId);
    }

    public async Task DeleteAsync(int id)
    {
        // Revert bill balances then soft delete
        var voucher = await _context.PaymentVouchers
            .Include(pv => pv.Allocations)
            .FirstOrDefaultAsync(pv => pv.Id == id);
            
        if (voucher != null)
        {
             foreach (var alloc in voucher.Allocations)
             {
                 var bill = await _context.Bills.FindAsync(alloc.BillId);
                 if (bill != null)
                 {
                     bill.AmountPaid -= alloc.AmountAllocated;
                     bill.BalanceDue = bill.GrandTotal - bill.AmountPaid;
                     if (bill.AmountPaid <= 0) bill.Status = DocumentStatus.Issued; // Assuming Issued/Approved is base state before payment
                     else bill.Status = DocumentStatus.PartiallyPaid;
                 }
             }
             
             voucher.IsDeleted = true;
             voucher.DeletedAt = DateTime.UtcNow;
             voucher.Status = DocumentStatus.Cancelled;
             await _context.SaveChangesAsync();
        }
    }
}
