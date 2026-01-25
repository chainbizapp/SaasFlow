using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services;

public class WorkScheduleService : IWorkScheduleService
{
    private readonly AppDbContext _context;

    public WorkScheduleService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<WorkSchedule> CreateAsync(int companyId, string name, TimeOnly startTime, TimeOnly endTime,
        string workingDays, int breakMinutes = 60, int graceMinutes = 15, bool isNightShift = false)
    {
        var schedule = new WorkSchedule
        {
            CompanyId = companyId,
            Name = name,
            StartTime = startTime,
            EndTime = endTime,
            WorkingDays = workingDays,
            BreakDurationMinutes = breakMinutes,
            GracePeriodMinutes = graceMinutes,
            IsNightShift = isNightShift,
            IsDefault = false,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        // If this is the first schedule for the company, make it default
        var hasSchedules = await _context.WorkSchedules
            .AnyAsync(ws => ws.CompanyId == companyId);
        if (!hasSchedules)
        {
            schedule.IsDefault = true;
        }

        _context.WorkSchedules.Add(schedule);
        await _context.SaveChangesAsync();

        return schedule;
    }

    public async Task<WorkSchedule?> GetByIdAsync(int id, int companyId)
    {
        return await _context.WorkSchedules
            .Include(ws => ws.Employees)
            .FirstOrDefaultAsync(ws => ws.Id == id && ws.CompanyId == companyId);
    }

    public async Task<IEnumerable<WorkSchedule>> GetAllAsync(int companyId, bool includeInactive = false)
    {
        var query = _context.WorkSchedules
            .Where(ws => ws.CompanyId == companyId);

        if (!includeInactive)
            query = query.Where(ws => ws.IsActive);

        return await query
            .Include(ws => ws.Employees)
            .OrderBy(ws => ws.Name)
            .ToListAsync();
    }

    public async Task<WorkSchedule> UpdateAsync(int id, int companyId, string? name = null, TimeOnly? startTime = null,
        TimeOnly? endTime = null, string? workingDays = null, int? breakMinutes = null, int? graceMinutes = null,
        bool? isNightShift = null, bool? isActive = null)
    {
        var schedule = await _context.WorkSchedules
            .FirstOrDefaultAsync(ws => ws.Id == id && ws.CompanyId == companyId)
            ?? throw new InvalidOperationException("Work schedule not found");

        if (name != null) schedule.Name = name;
        if (startTime.HasValue) schedule.StartTime = startTime.Value;
        if (endTime.HasValue) schedule.EndTime = endTime.Value;
        if (workingDays != null) schedule.WorkingDays = workingDays;
        if (breakMinutes.HasValue) schedule.BreakDurationMinutes = breakMinutes.Value;
        if (graceMinutes.HasValue) schedule.GracePeriodMinutes = graceMinutes.Value;
        if (isNightShift.HasValue) schedule.IsNightShift = isNightShift.Value;
        if (isActive.HasValue) schedule.IsActive = isActive.Value;

        await _context.SaveChangesAsync();
        return schedule;
    }

    public async Task DeleteAsync(int id, int companyId)
    {
        var schedule = await _context.WorkSchedules
            .Include(ws => ws.Employees)
            .FirstOrDefaultAsync(ws => ws.Id == id && ws.CompanyId == companyId)
            ?? throw new InvalidOperationException("Work schedule not found");

        if (schedule.IsDefault)
            throw new InvalidOperationException("Cannot delete the default schedule");

        if (schedule.Employees.Any(e => e.Status == "Active"))
            throw new InvalidOperationException("Cannot delete schedule with active employees assigned");

        // Soft delete
        schedule.IsActive = false;
        await _context.SaveChangesAsync();
    }

    public async Task SetDefaultAsync(int id, int companyId)
    {
        var schedule = await _context.WorkSchedules
            .FirstOrDefaultAsync(ws => ws.Id == id && ws.CompanyId == companyId)
            ?? throw new InvalidOperationException("Work schedule not found");

        // Clear current default
        var currentDefault = await _context.WorkSchedules
            .Where(ws => ws.CompanyId == companyId && ws.IsDefault)
            .ToListAsync();

        foreach (var s in currentDefault)
        {
            s.IsDefault = false;
        }

        schedule.IsDefault = true;
        await _context.SaveChangesAsync();
    }

    public async Task AssignEmployeesAsync(int id, int companyId, IEnumerable<int> employeeIds, DateOnly? effectiveDate = null)
    {
        var schedule = await _context.WorkSchedules
            .FirstOrDefaultAsync(ws => ws.Id == id && ws.CompanyId == companyId)
            ?? throw new InvalidOperationException("Work schedule not found");

        var employees = await _context.Employees
            .Where(e => e.CompanyId == companyId && employeeIds.Contains(e.Id))
            .ToListAsync();

        foreach (var employee in employees)
        {
            employee.WorkScheduleId = schedule.Id;
        }

        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<Employee>> GetAssignedEmployeesAsync(int id, int companyId)
    {
        var schedule = await _context.WorkSchedules
            .Include(ws => ws.Employees.Where(e => e.Status == "Active"))
            .FirstOrDefaultAsync(ws => ws.Id == id && ws.CompanyId == companyId)
            ?? throw new InvalidOperationException("Work schedule not found");

        return schedule.Employees;
    }

    public async Task<WorkSchedule?> GetDefaultAsync(int companyId)
    {
        return await _context.WorkSchedules
            .FirstOrDefaultAsync(ws => ws.CompanyId == companyId && ws.IsDefault && ws.IsActive);
    }

    /// <summary>
    /// Creates a default work schedule for a company if none exists
    /// </summary>
    public async Task EnsureDefaultScheduleAsync(int companyId)
    {
        var hasDefault = await _context.WorkSchedules
            .AnyAsync(ws => ws.CompanyId == companyId && ws.IsDefault);

        if (!hasDefault)
        {
            await CreateAsync(
                companyId,
                "Standard 9-6",
                new TimeOnly(9, 0),
                new TimeOnly(18, 0),
                "Mon,Tue,Wed,Thu,Fri",
                60,
                15,
                false);
        }
    }
}
