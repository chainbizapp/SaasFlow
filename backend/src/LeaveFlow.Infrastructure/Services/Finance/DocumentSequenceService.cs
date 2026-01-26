using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class DocumentSequenceService : IDocumentSequenceService
{
    private readonly AppDbContext _context;

    public DocumentSequenceService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<string> GetNextNumberAsync(int companyId, FinanceDocumentType type, DateTime transactionDate)
    {
        var year = transactionDate.Year;
        
        // Find existing sequence
        var sequence = await _context.Set<DocumentSequence>()
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.DocumentType == type && s.Year == year);

        if (sequence == null)
        {
            // Create new sequence if missing for this year
            var prefix = await GetDefaultPrefixAsync(companyId, type);
            sequence = new DocumentSequence
            {
                CompanyId = companyId,
                DocumentType = type,
                Year = year,
                Prefix = prefix,
                LastNumber = 0
            };
            _context.Set<DocumentSequence>().Add(sequence);
        }

        // Increment and return formatted number
        // Note: Actual DB concurrency should be handled by transaction serialization or optimistic locking in a real high-volume system.
        // Here we rely on the DbContext transaction scope if called within one, or simple updates.
        // For strict gap-less numbering, serialization is required.
        var number = sequence.GetNextNumber();
        
        // If this is a standalone operation, we must save.
        // But usually this service is called within a larger transaction (creating invoice).
        // For safety, we DO NOT save changes here to allow the caller to save as part of their atomic unit of work.
        // However, if the caller expects a number and then saves, it might be fine.
        // Wait, if we assume DI scope is mostly scoped and DbContext is shared, 
        // calling SaveChanges here might commit incomplete transaction if called inside another service.
        // But sequence numbers usually need to be "reserved". 
        // For MVP, we'll increment in memory attached to context, and caller calls SaveChanges.
        
        return number;
    }

    public async Task SetPrefixAsync(int companyId, FinanceDocumentType type, string prefix)
    {
        // Update current year or create configuration for future?
        var currentYear = DateTime.UtcNow.Year;
        var sequence = await _context.Set<DocumentSequence>()
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.DocumentType == type && s.Year == currentYear);

        if (sequence != null)
        {
            sequence.Prefix = prefix;
        }
        else
        {
            _context.Set<DocumentSequence>().Add(new DocumentSequence
            {
                CompanyId = companyId,
                DocumentType = type,
                Year = currentYear,
                Prefix = prefix,
                LastNumber = 0
            });
        }
        await _context.SaveChangesAsync();
    }

    private Task<string> GetDefaultPrefixAsync(int companyId, FinanceDocumentType type)
    {
        // Could look up previous year's prefix or use system defaults
        return Task.FromResult(type switch
        {
            FinanceDocumentType.Quotation => "QT",
            FinanceDocumentType.Invoice => "INV",
            FinanceDocumentType.Receipt => "RCP",
            FinanceDocumentType.TaxInvoice => "TAX",
            FinanceDocumentType.Bill => "BILL",
            FinanceDocumentType.PaymentVoucher => "PV",
            FinanceDocumentType.JournalEntry => "JE",
            FinanceDocumentType.CreditNote => "CN",
            FinanceDocumentType.DebitNote => "DN",
            _ => "DOC"
        });
    }
}
