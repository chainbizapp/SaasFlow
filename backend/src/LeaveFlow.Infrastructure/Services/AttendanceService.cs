using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services;

public class AttendanceService : IAttendanceService
{
    private readonly AppDbContext _context;

    public AttendanceService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Attendance> CheckInAsync(int employeeId)
    {
        var employee = await _context.Employees
            .Include(e => e.WorkSchedule)
            .FirstOrDefaultAsync(e => e.Id == employeeId)
            ?? throw new InvalidOperationException("Employee not found");

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        
        // Check for approved WFH on this date
        var hasApprovedWFH = await _context.WFHRequests
            .AnyAsync(r => r.EmployeeId == employeeId && r.WFHDate == today && r.Status == "Approved");
        
        // Check if already checked in today
        var existing = await _context.Attendances
            .FirstOrDefaultAsync(a => a.EmployeeId == employeeId && a.Date == today);

        if (existing != null)
        {
            if (existing.CheckInTime.HasValue)
                throw new InvalidOperationException("Already checked in today");
            
            // Update existing record
            existing.CheckInTime = DateTimeOffset.UtcNow;
            existing.Status = hasApprovedWFH ? "WFH" : "Present";
            existing.UpdatedAt = DateTime.UtcNow;
            
            // Check if late (but not for WFH)
            if (!hasApprovedWFH && employee.WorkSchedule != null)
            {
                var scheduledStart = new TimeOnly(employee.WorkSchedule.StartTime.Hour, employee.WorkSchedule.StartTime.Minute);
                var graceEnd = scheduledStart.AddMinutes(employee.WorkSchedule.GracePeriodMinutes);
                var checkInTime = TimeOnly.FromTimeSpan(existing.CheckInTime.Value.TimeOfDay);
                
                if (checkInTime > graceEnd)
                {
                    existing.Status = "Late";
                    existing.Flags |= (int)AttendanceFlags.LateArrival;
                }
            }
            
            await _context.SaveChangesAsync();
            return existing;
        }

        // Create new attendance record
        var attendance = new Attendance
        {
            EmployeeId = employeeId,
            Date = today,
            CheckInTime = DateTimeOffset.UtcNow,
            Status = hasApprovedWFH ? "WFH" : "Present",
            CreatedAt = DateTime.UtcNow
        };

        // Check if late (but not for WFH)
        if (!hasApprovedWFH && employee.WorkSchedule != null)
        {
            var scheduledStart = new TimeOnly(employee.WorkSchedule.StartTime.Hour, employee.WorkSchedule.StartTime.Minute);
            var graceEnd = scheduledStart.AddMinutes(employee.WorkSchedule.GracePeriodMinutes);
            var checkInTime = TimeOnly.FromTimeSpan(attendance.CheckInTime.Value.TimeOfDay);
            
            if (checkInTime > graceEnd)
            {
                attendance.Status = "Late";
                attendance.Flags |= (int)AttendanceFlags.LateArrival;
            }
        }

        _context.Attendances.Add(attendance);
        await _context.SaveChangesAsync();

        return attendance;
    }

    public async Task<Attendance> CheckOutAsync(int employeeId)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        
        var attendance = await _context.Attendances
            .Include(a => a.Employee)
            .ThenInclude(e => e!.WorkSchedule)
            .FirstOrDefaultAsync(a => a.EmployeeId == employeeId && a.Date == today)
            ?? throw new InvalidOperationException("No check-in found for today");

        if (!attendance.CheckInTime.HasValue)
            throw new InvalidOperationException("Must check in before checking out");

        if (attendance.CheckOutTime.HasValue)
            throw new InvalidOperationException("Already checked out today");

        attendance.CheckOutTime = DateTimeOffset.UtcNow;
        attendance.UpdatedAt = DateTime.UtcNow;

        // Calculate worked hours
        var duration = attendance.CheckOutTime.Value - attendance.CheckInTime.Value;
        var breakMinutes = attendance.Employee?.WorkSchedule?.BreakDurationMinutes ?? 60;
        attendance.WorkedHours = Math.Round((decimal)(duration.TotalHours - breakMinutes / 60.0), 2);

        // Check for early departure
        if (attendance.Employee?.WorkSchedule != null)
        {
            var scheduledEnd = new TimeOnly(
                attendance.Employee.WorkSchedule.EndTime.Hour, 
                attendance.Employee.WorkSchedule.EndTime.Minute);
            var checkOutTime = TimeOnly.FromTimeSpan(attendance.CheckOutTime.Value.TimeOfDay);
            
            if (checkOutTime < scheduledEnd)
            {
                attendance.Flags |= (int)AttendanceFlags.EarlyDeparture;
            }
        }

        await _context.SaveChangesAsync();
        return attendance;
    }

    public async Task<Attendance?> GetTodayAttendanceAsync(int employeeId)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        return await _context.Attendances
            .Include(a => a.Employee)
            .ThenInclude(e => e!.WorkSchedule)
            .FirstOrDefaultAsync(a => a.EmployeeId == employeeId && a.Date == today);
    }

    public async Task<IEnumerable<Attendance>> GetMyHistoryAsync(int employeeId, DateOnly startDate, DateOnly endDate)
    {
        return await _context.Attendances
            .Where(a => a.EmployeeId == employeeId && a.Date >= startDate && a.Date <= endDate)
            .OrderByDescending(a => a.Date)
            .ToListAsync();
    }

    public async Task<PagedResult<Attendance>> GetAllAsync(int companyId, AttendanceFilter filter)
    {
        var query = _context.Attendances
            .Include(a => a.Employee)
            .Where(a => a.Employee!.CompanyId == companyId);

        // Apply filters
        if (filter.Date.HasValue)
        {
            query = query.Where(a => a.Date == filter.Date.Value);
        }
        else
        {
            if (filter.StartDate.HasValue)
                query = query.Where(a => a.Date >= filter.StartDate.Value);
            if (filter.EndDate.HasValue)
                query = query.Where(a => a.Date <= filter.EndDate.Value);
        }

        if (filter.EmployeeId.HasValue)
        {
            query = query.Where(a => a.EmployeeId == filter.EmployeeId.Value);
        }

        if (filter.DepartmentId.HasValue)
        {
            query = query.Where(a => a.Employee!.DepartmentId == filter.DepartmentId.Value);
        }

        if (!string.IsNullOrEmpty(filter.Status))
        {
            query = query.Where(a => a.Status == filter.Status);
        }

        if (filter.FlagsOnly)
        {
            query = query.Where(a => a.Flags > 0);
        }

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(a => a.Date)
            .ThenBy(a => a.Employee!.FullName)
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();

        return new PagedResult<Attendance>(items, totalCount, filter.Page, filter.PageSize);
    }

    public async Task<Attendance> UpdateAsync(int id, int companyId, DateTimeOffset? checkInTime, DateTimeOffset? checkOutTime,
        string? status, string? notes, int modifiedByUserId)
    {
        var attendance = await _context.Attendances
            .Include(a => a.Employee)
            .FirstOrDefaultAsync(a => a.Id == id && a.Employee!.CompanyId == companyId)
            ?? throw new InvalidOperationException("Attendance record not found");

        if (checkInTime.HasValue) attendance.CheckInTime = checkInTime;
        if (checkOutTime.HasValue) attendance.CheckOutTime = checkOutTime;
        if (status != null) attendance.Status = status;
        if (notes != null) attendance.Notes = notes;

        // Recalculate worked hours
        if (attendance.CheckInTime.HasValue && attendance.CheckOutTime.HasValue)
        {
            var duration = attendance.CheckOutTime.Value - attendance.CheckInTime.Value;
            var breakMinutes = attendance.Employee?.WorkSchedule?.BreakDurationMinutes ?? 60;
            attendance.WorkedHours = Math.Round((decimal)(duration.TotalHours - breakMinutes / 60.0), 2);
        }

        attendance.IsManualEntry = true;
        attendance.ModifiedByUserId = modifiedByUserId;
        attendance.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return attendance;
    }

    public async Task<Attendance> CreateManualEntryAsync(int employeeId, int companyId, DateOnly date,
        DateTimeOffset? checkInTime, DateTimeOffset? checkOutTime, string status, string? notes, int createdByUserId)
    {
        var employee = await _context.Employees
            .FirstOrDefaultAsync(e => e.Id == employeeId && e.CompanyId == companyId)
            ?? throw new InvalidOperationException("Employee not found");

        // Check if record exists for date
        var existing = await _context.Attendances
            .FirstOrDefaultAsync(a => a.EmployeeId == employeeId && a.Date == date);

        if (existing != null)
            throw new InvalidOperationException($"Attendance record already exists for {date}");

        var attendance = new Attendance
        {
            EmployeeId = employeeId,
            Date = date,
            CheckInTime = checkInTime,
            CheckOutTime = checkOutTime,
            Status = status,
            Notes = notes,
            IsManualEntry = true,
            ModifiedByUserId = createdByUserId,
            CreatedAt = DateTime.UtcNow
        };

        // Calculate worked hours if both times are provided
        if (checkInTime.HasValue && checkOutTime.HasValue)
        {
            var duration = checkOutTime.Value - checkInTime.Value;
            var breakMinutes = employee.WorkSchedule?.BreakDurationMinutes ?? 60;
            attendance.WorkedHours = Math.Round((decimal)(duration.TotalHours - breakMinutes / 60.0), 2);
        }

        _context.Attendances.Add(attendance);
        await _context.SaveChangesAsync();

        return attendance;
    }

    public async Task<object> GetSummaryAsync(int companyId, DateOnly startDate, DateOnly endDate, int? departmentId = null)
    {
        var query = _context.Attendances
            .Include(a => a.Employee)
            .Where(a => a.Employee!.CompanyId == companyId && a.Date >= startDate && a.Date <= endDate);

        if (departmentId.HasValue)
        {
            query = query.Where(a => a.Employee!.DepartmentId == departmentId.Value);
        }

        var records = await query.ToListAsync();
        var employees = records.Select(r => r.EmployeeId).Distinct().Count();
        var workDays = records.Select(r => r.Date).Distinct().Count();

        return new
        {
            TotalEmployees = employees,
            TotalWorkDays = workDays,
            PresentCount = records.Count(r => r.Status == "Present"),
            AbsentCount = records.Count(r => r.Status == "Absent"),
            LateCount = records.Count(r => r.Status == "Late"),
            WfhCount = records.Count(r => r.Status == "WFH"),
            AverageWorkedHours = records.Where(r => r.WorkedHours.HasValue).Select(r => r.WorkedHours!.Value).DefaultIfEmpty(0).Average(),
            AttendanceRate = records.Count == 0 ? 0 : (double)records.Count(r => r.Status != "Absent") / records.Count * 100
        };
    }

    public async Task<byte[]> ExportToExcelAsync(int companyId, DateOnly startDate, DateOnly endDate, int? departmentId = null, int? employeeId = null)
    {
        var query = _context.Attendances
            .Include(a => a.Employee)
            .ThenInclude(e => e!.Department)
            .Where(a => a.Employee!.CompanyId == companyId && a.Date >= startDate && a.Date <= endDate);

        if (departmentId.HasValue)
            query = query.Where(a => a.Employee!.DepartmentId == departmentId.Value);

        if (employeeId.HasValue)
            query = query.Where(a => a.EmployeeId == employeeId.Value);

        var records = await query
            .OrderBy(a => a.Date)
            .ThenBy(a => a.Employee!.FullName)
            .ToListAsync();

        using var workbook = new ClosedXML.Excel.XLWorkbook();
        var worksheet = workbook.Worksheets.Add("Attendance Report");

        // Header row
        worksheet.Cell(1, 1).Value = "Date";
        worksheet.Cell(1, 2).Value = "Employee Code";
        worksheet.Cell(1, 3).Value = "Employee Name";
        worksheet.Cell(1, 4).Value = "Department";
        worksheet.Cell(1, 5).Value = "Check In";
        worksheet.Cell(1, 6).Value = "Check Out";
        worksheet.Cell(1, 7).Value = "Worked Hours";
        worksheet.Cell(1, 8).Value = "Status";
        worksheet.Cell(1, 9).Value = "Late";
        worksheet.Cell(1, 10).Value = "Early Out";
        worksheet.Cell(1, 11).Value = "Notes";

        // Style header
        var headerRange = worksheet.Range(1, 1, 1, 11);
        headerRange.Style.Font.Bold = true;
        headerRange.Style.Fill.BackgroundColor = ClosedXML.Excel.XLColor.FromHtml("#4F46E5");
        headerRange.Style.Font.FontColor = ClosedXML.Excel.XLColor.White;

        // Data rows
        var row = 2;
        foreach (var r in records)
        {
            worksheet.Cell(row, 1).Value = r.Date.ToString("yyyy-MM-dd");
            worksheet.Cell(row, 2).Value = r.Employee?.EmployeeCode ?? "";
            worksheet.Cell(row, 3).Value = r.Employee?.FullName ?? "";
            worksheet.Cell(row, 4).Value = r.Employee?.Department?.Name ?? "";
            worksheet.Cell(row, 5).Value = r.CheckInTime?.ToString("HH:mm") ?? "";
            worksheet.Cell(row, 6).Value = r.CheckOutTime?.ToString("HH:mm") ?? "";
            worksheet.Cell(row, 7).Value = r.WorkedHours ?? 0;
            worksheet.Cell(row, 8).Value = r.Status;
            worksheet.Cell(row, 9).Value = (r.Flags & (int)AttendanceFlags.LateArrival) != 0 ? "Yes" : "";
            worksheet.Cell(row, 10).Value = (r.Flags & (int)AttendanceFlags.EarlyDeparture) != 0 ? "Yes" : "";
            worksheet.Cell(row, 11).Value = r.Notes ?? "";
            row++;
        }

        // Auto-fit columns
        worksheet.Columns().AdjustToContents();

        // Add summary section
        row += 2;
        worksheet.Cell(row, 1).Value = "Summary";
        worksheet.Cell(row, 1).Style.Font.Bold = true;
        row++;
        worksheet.Cell(row, 1).Value = "Report Period:";
        worksheet.Cell(row, 2).Value = $"{startDate:yyyy-MM-dd} to {endDate:yyyy-MM-dd}";
        row++;
        worksheet.Cell(row, 1).Value = "Total Records:";
        worksheet.Cell(row, 2).Value = records.Count;
        row++;
        worksheet.Cell(row, 1).Value = "Present:";
        worksheet.Cell(row, 2).Value = records.Count(r => r.Status == "Present");
        row++;
        worksheet.Cell(row, 1).Value = "Late:";
        worksheet.Cell(row, 2).Value = records.Count(r => r.Status == "Late");
        row++;
        worksheet.Cell(row, 1).Value = "Absent:";
        worksheet.Cell(row, 2).Value = records.Count(r => r.Status == "Absent");

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }
}
