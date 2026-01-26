using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Mapster;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class JournalEntryService : IJournalEntryService
{
    private readonly AppDbContext _context;
    private readonly IDocumentSequenceService _sequenceService;
    private readonly IAccountingPeriodService _periodService;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public JournalEntryService(
        AppDbContext context,
        IDocumentSequenceService sequenceService,
        IAccountingPeriodService periodService,
        ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _sequenceService = sequenceService;
        _periodService = periodService;
        _companyAccessor = companyAccessor;
    }

    public async Task<List<JournalEntryDto>> GetEntriesAsync(DateTime? from = null, DateTime? to = null)
    {
        var companyId = _companyAccessor.CompanyId;
        var query = _context.JournalEntries
            .Include(j => j.CreatedBy)
            .Include(j => j.Lines)
                .ThenInclude(l => l.Account)
            .Where(j => j.CompanyId == companyId);

        if (from.HasValue) query = query.Where(j => j.Date >= from.Value);
        if (to.HasValue) query = query.Where(j => j.Date <= to.Value);

        var entries = await query.OrderByDescending(j => j.Date).ThenByDescending(j => j.JournalNumber).ToListAsync();
        
        var dtos = entries.Adapt<List<JournalEntryDto>>();
        
        // Map user names if needed manually or Mapster config (let's do manual for quickness)
        for (int i = 0; i < entries.Count; i++)
        {
            var entry = entries[i];
            var dto = dtos[i];
            dto.CreatedByName = entry.CreatedBy.FullName;
            dto.TotalDebit = entry.TotalDebit;
            dto.TotalCredit = entry.TotalCredit;
        }

        return dtos;
    }

    public async Task<JournalEntryDto> GetEntryAsync(int id)
    {
        var entry = await _context.JournalEntries
            .Include(j => j.CreatedBy)
            .Include(j => j.PostedBy)
            .Include(j => j.Lines)
                .ThenInclude(l => l.Account)
            .FirstOrDefaultAsync(j => j.Id == id);
            
        if (entry == null) throw new KeyNotFoundException("Journal Entry not found");

        var dto = entry.Adapt<JournalEntryDto>();
        dto.CreatedByName = entry.CreatedBy.FullName;
        if (entry.PostedBy != null)
        {
            dto.PostedByName = entry.PostedBy.FullName;
        }
        
        return dto;
    }

    public async Task<JournalEntryDto> CreateManualEntryAsync(JournalEntryDto dto, int userId)
    {
        var companyId = _companyAccessor.CompanyId;

        if (await _periodService.IsDateInClosedPeriodAsync(dto.Date))
            throw new InvalidOperationException("Cannot create entry in a closed period");

        ValidateBalance(dto.Lines);

        var entry = new JournalEntry
        {
            CompanyId = companyId,
            Date = dto.Date,
            Description = dto.Description,
            Reference = dto.Reference,
            Status = DocumentStatus.Draft,
            SourceType = JournalSourceType.Manual,
            CreatedById = userId,
            CreatedAt = DateTime.UtcNow,
            TotalDebit = dto.Lines.Sum(l => l.Debit),
            TotalCredit = dto.Lines.Sum(l => l.Credit)
        };

        entry.JournalNumber = await _sequenceService.GetNextNumberAsync(companyId, FinanceDocumentType.JournalEntry, dto.Date);

        foreach (var lineDto in dto.Lines)
        {
            entry.Lines.Add(new JournalEntryLine
            {
                AccountId = lineDto.AccountId,
                Description = lineDto.Description,
                Debit = lineDto.Debit,
                Credit = lineDto.Credit
            });
        }

        _context.JournalEntries.Add(entry);
        await _context.SaveChangesAsync();

        return entry.Adapt<JournalEntryDto>();
    }

    public async Task<JournalEntryDto> CreateSystemEntryAsync(JournalEntryDto dto, int userId)
    {
        var companyId = _companyAccessor.CompanyId;

        // System entries are usually auto-posted
         if (await _periodService.IsDateInClosedPeriodAsync(dto.Date))
            throw new InvalidOperationException("Cannot create entry in a closed period");

        ValidateBalance(dto.Lines);

        var entry = new JournalEntry
        {
            CompanyId = companyId,
            Date = dto.Date,
            Description = dto.Description,
            Reference = dto.Reference,
            Status = DocumentStatus.Issued, // Or Posted? Using Issued/Approved for now. Let's use Approved for Posted equivalent if DocumentStatus doesn't have Posted. 
            // Checking DocumentStatus: Draft, PendingApproval, Approved, Rejected, Issued. 
            // For JournalEntry, "Approved" or "Issued" works. Let's use "Approved" as Posted.
           
            SourceType = dto.SourceType,
            SourceDocumentId = dto.SourceDocumentId,
            CreatedById = userId,
            CreatedAt = DateTime.UtcNow,
            PostedById = userId, // Auto-post by system/user action
            PostedAt = DateTime.UtcNow,
            TotalDebit = dto.Lines.Sum(l => l.Debit),
            TotalCredit = dto.Lines.Sum(l => l.Credit)
        };
        
        // Re-map status to Approved to represent Posted
        entry.Status = DocumentStatus.Approved;

        entry.JournalNumber = await _sequenceService.GetNextNumberAsync(companyId, FinanceDocumentType.JournalEntry, dto.Date);

        foreach (var lineDto in dto.Lines)
        {
            entry.Lines.Add(new JournalEntryLine
            {
                AccountId = lineDto.AccountId,
                Description = lineDto.Description,
                Debit = lineDto.Debit,
                Credit = lineDto.Credit
            });
        }

        _context.JournalEntries.Add(entry);
        await _context.SaveChangesAsync();
        
        return entry.Adapt<JournalEntryDto>();
    }

    public async Task PostEntryAsync(int id, int userId)
    {
        var entry = await _context.JournalEntries.Include(j => j.Lines).FirstOrDefaultAsync(j => j.Id == id);
        if (entry == null) throw new KeyNotFoundException("Entry not found");
        
        if (entry.Status == DocumentStatus.Approved) return; // Already posted

        if (await _periodService.IsDateInClosedPeriodAsync(entry.Date))
            throw new InvalidOperationException("Cannot post entry in a closed period");

        var linesDto = entry.Lines.Adapt<List<JournalEntryLineDto>>();
        ValidateBalance(linesDto);

        entry.Status = DocumentStatus.Approved;
        entry.PostedById = userId;
        entry.PostedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
    }

    public async Task VoidEntryAsync(int id, int userId)
    {
        var entry = await _context.JournalEntries.FindAsync(id);
        if (entry == null) throw new KeyNotFoundException("Entry not found");
        
        if (await _periodService.IsDateInClosedPeriodAsync(entry.Date))
            throw new InvalidOperationException("Cannot void entry in a closed period");

        entry.Status = DocumentStatus.Cancelled;
        // Typically we should also maybe reverse it if it was posted? 
        // For MVP, marking as Cancelled filters it out of reports (usually).
        
        await _context.SaveChangesAsync();
    }

    private void ValidateBalance(List<JournalEntryLineDto> lines)
    {
        var totalDebit = lines.Sum(l => l.Debit);
        var totalCredit = lines.Sum(l => l.Credit);

        if (Math.Abs(totalDebit - totalCredit) > 0.01m)
        {
            throw new InvalidOperationException($"Journal Entry is not balanced. Debit: {totalDebit}, Credit: {totalCredit}");
        }
    }
}
