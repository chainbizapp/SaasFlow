using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Sales;

/// <summary>
/// Generates unique quotation numbers with tenant-scoped sequences
/// Thread-safe implementation using database sequence
/// </summary>
public class QuotationNumberGenerator : IQuotationNumberGenerator
{
    private readonly AppDbContext _context;
    private static readonly SemaphoreSlim _lock = new(1, 1);

    public QuotationNumberGenerator(AppDbContext context)
    {
        _context = context;
    }

    /// <inheritdoc />
    public async Task<string> GenerateAsync(int companyId)
    {
        await _lock.WaitAsync();
        try
        {
            var year = DateTime.UtcNow.Year;
            var sequenceKey = $"Quotation_{companyId}_{year}";
            
            // Get or create sequence tracking record
            var sequence = await _context.QuotationSequences
                .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.Year == year);

            if (sequence == null)
            {
                sequence = new QuotationSequence
                {
                    CompanyId = companyId,
                    Year = year,
                    LastNumber = 0
                };
                _context.QuotationSequences.Add(sequence);
            }

            sequence.LastNumber++;
            await _context.SaveChangesAsync();

            return FormatQuotationNumber(year, sequence.LastNumber);
        }
        finally
        {
            _lock.Release();
        }
    }

    /// <inheritdoc />
    public async Task<string> PreviewNextAsync(int companyId)
    {
        var year = DateTime.UtcNow.Year;
        
        var sequence = await _context.QuotationSequences
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.CompanyId == companyId && s.Year == year);

        var nextNumber = (sequence?.LastNumber ?? 0) + 1;
        return FormatQuotationNumber(year, nextNumber);
    }

    private static string FormatQuotationNumber(int year, int sequence)
    {
        return $"QT{year}-{sequence:D4}";
    }
}

/// <summary>
/// Entity for tracking quotation number sequences per tenant per year
/// </summary>
public class QuotationSequence
{
    public int Id { get; set; }
    public int CompanyId { get; set; }
    public int Year { get; set; }
    public int LastNumber { get; set; }
}
