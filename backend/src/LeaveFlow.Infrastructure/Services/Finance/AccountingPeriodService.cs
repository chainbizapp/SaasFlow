using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Interfaces.Finance;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Mapster;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class AccountingPeriodService : IAccountingPeriodService
{
    private readonly AppDbContext _context;
    private readonly ICurrentCompanyAccessor _companyAccessor;

    public AccountingPeriodService(AppDbContext context, ICurrentCompanyAccessor companyAccessor)
    {
        _context = context;
        _companyAccessor = companyAccessor;
    }

    public async Task<List<AccountingPeriodDto>> GetPeriodsAsync(int year)
    {
        var companyId = _companyAccessor.CompanyId;
        var periods = await _context.AccountingPeriods
            .Include(p => p.ClosedBy)
            .Where(p => p.CompanyId == companyId && p.Year == year)
            .OrderBy(p => p.Month)
            .ToListAsync();

        // If no periods exist for the year, maybe we should auto-generate them?
        // Or just return what we have. Typically periods are created setup.
        // For MVP, lets assume we return what is found.
        
        var dtos = periods.Adapt<List<AccountingPeriodDto>>();
        foreach(var dto in dtos)
        {
            var p = periods.FirstOrDefault(x => x.Id == dto.Id);
            if (p?.ClosedBy != null)
            {
               // Simplified user name mapping
               dto.ClosedByName = p.ClosedBy.FullName; 
            }
        }
        return dtos;
    }

    public async Task ClosePeriodAsync(int id, int userId)
    {
        var period = await _context.AccountingPeriods.FindAsync(id);
        if (period == null) throw new KeyNotFoundException("Period not found");

        if (period.IsClosed) return;

        // Logic to check if previous periods are closed?
        // Logic to validate all docs posted?
        
        period.IsClosed = true;
        period.ClosedAt = DateTime.UtcNow;
        period.ClosedById = userId;

        await _context.SaveChangesAsync();
    }

    public async Task ReopenPeriodAsync(int id, int userId)
    {
        var period = await _context.AccountingPeriods.FindAsync(id);
        if (period == null) throw new KeyNotFoundException("Period not found");
        
        // Logic to check if future periods are open? (Cannot reopen Jan if Feb is closed)

        period.IsClosed = false;
        period.ClosedAt = null;
        period.ClosedById = null;

        await _context.SaveChangesAsync();
    }

    public async Task<bool> IsDateInClosedPeriodAsync(DateTime date)
    {
        var companyId = _companyAccessor.CompanyId;
        var year = date.Year;
        var month = date.Month;

        var period = await _context.AccountingPeriods
            .FirstOrDefaultAsync(p => p.CompanyId == companyId && p.Year == year && p.Month == month);

        return period != null && period.IsClosed;
    }
}
