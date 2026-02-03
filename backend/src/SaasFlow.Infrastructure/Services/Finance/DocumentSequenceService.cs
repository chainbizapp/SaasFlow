using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces.Finance;
using SaasFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Globalization;

namespace SaasFlow.Infrastructure.Services.Finance;

public class DocumentSequenceService : IDocumentSequenceService
{
    private readonly AppDbContext _context;

    public DocumentSequenceService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<string> GetNextNumberAsync(int companyId, FinanceDocumentType type, DateTime transactionDate)
    {
        // 1. Get Configuration
        var config = await _context.Set<DocumentFormatConfig>()
            .FirstOrDefaultAsync(c => c.CompanyId == companyId && c.DocumentType == type);

        string prefix;
        string separator = "-";
        string dateFormat = "yyyy";
        int runningLength = 4;
        
        if (config != null)
        {
            prefix = config.Prefix;
            separator = config.Separator ?? "";
            dateFormat = config.DateFormat;
            runningLength = config.RunningLength;
        }
        else
        {
            prefix = await GetDefaultPrefixAsync(companyId, type);
        }

        // 2. Determine Period (Year vs Month)
        // If format contains 'M' (Month), we assume monthly running numbers
        bool isMonthly = dateFormat.Contains("M");
        int periodKey = isMonthly 
            ? transactionDate.Year * 100 + transactionDate.Month 
            : transactionDate.Year;

        // 3. Find existing sequence for this period
        var sequence = await _context.Set<DocumentSequence>()
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.DocumentType == type && s.Year == periodKey);

        if (sequence == null)
        {
            // Create new sequence
            sequence = new DocumentSequence
            {
                CompanyId = companyId,
                DocumentType = type,
                Year = periodKey,
                Prefix = prefix,
                LastNumber = 0
            };
            _context.Set<DocumentSequence>().Add(sequence);
        }
        else
        {
            // Update prefix if it changed in config (optional, but good practice)
            if (sequence.Prefix != prefix)
                sequence.Prefix = prefix;
        }

        // 4. Increment
        sequence.LastNumber++;
        
        // 5. Format Output
        string datePart = string.IsNullOrEmpty(dateFormat) ? "" : transactionDate.ToString(dateFormat, CultureInfo.InvariantCulture);
        string numberPart = sequence.LastNumber.ToString($"D{runningLength}");
        
        // Format: {Prefix}{DatePart}{Separator}{Number}
        // If DatePart is empty, maybe skip separator? Usually YES.
        // But if Separator is inside config, we use it.
        
        // Adjust for cases:
        // INV-2026-0001 (Prefix=INV, Date=2026, Sep=-)
        // INV202601-0001 (Prefix=INV, Date=202601, Sep=-)
        
        string result;
        if (string.IsNullOrEmpty(datePart))
        {
             result = $"{prefix}{separator}{numberPart}";
        }
        else
        {
             // If prefix is empty, don't double separator
             if (string.IsNullOrEmpty(prefix))
                 result = $"{datePart}{separator}{numberPart}";
             else
                 // Use Separator only between Date and Number? Or Prefix and Date?
                 // Standard pattern: PREFIX + DATE + SEPARATOR + NUMBER
                 // e.g. INV2026-001
                 result = $"{prefix}{datePart}{separator}{numberPart}";
        }

        return result;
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
