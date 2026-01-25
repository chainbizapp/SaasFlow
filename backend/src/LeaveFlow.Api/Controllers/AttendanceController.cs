using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeaveFlow.Api.Controllers;

[ApiController]
[Route("api/hr/attendance")]
[Authorize]
public class AttendanceController : ControllerBase
{
    private readonly IAttendanceService _attendanceService;
    private readonly IEmployeeService _employeeService;

    public AttendanceController(IAttendanceService attendanceService, IEmployeeService employeeService)
    {
        _attendanceService = attendanceService;
        _employeeService = employeeService;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId")!);
    private int GetUserId() => int.Parse(User.FindFirstValue("userId")!);

    private async Task<int?> GetEmployeeIdAsync()
    {
        var userIdClaim = User.FindFirstValue("employeeId");
        if (!string.IsNullOrEmpty(userIdClaim) && int.TryParse(userIdClaim, out var empId))
            return empId;
        
        // Fallback: look up employee by userId
        var userId = GetUserId();
        var companyId = GetCompanyId();
        var employees = await _employeeService.GetAllAsync(companyId, new EmployeeListFilter(null, null, null, false, 1, 1000, string.Empty, string.Empty));
        var employee = employees.Items.FirstOrDefault(e => e.UserId == userId);
        return employee?.Id;
    }

    #region Employee Self-Service

    // POST /api/hr/attendance/check-in
    [HttpPost("check-in")]
    public async Task<ActionResult<AttendanceDto>> CheckIn()
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            var attendance = await _attendanceService.CheckInAsync(employeeId.Value);
            return Ok(MapToDto(attendance));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // POST /api/hr/attendance/check-out
    [HttpPost("check-out")]
    public async Task<ActionResult<AttendanceDto>> CheckOut()
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            var attendance = await _attendanceService.CheckOutAsync(employeeId.Value);
            return Ok(MapToDto(attendance));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET /api/hr/attendance/today
    [HttpGet("today")]
    public async Task<ActionResult<AttendanceDto?>> GetToday()
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return Ok(null);

        var attendance = await _attendanceService.GetTodayAttendanceAsync(employeeId.Value);
        return Ok(attendance != null ? MapToDto(attendance) : null);
    }

    // GET /api/hr/attendance/my-history
    [HttpGet("my-history")]
    public async Task<ActionResult<IEnumerable<AttendanceDto>>> GetMyHistory(
        [FromQuery] string? startDate,
        [FromQuery] string? endDate)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return Ok(Array.Empty<AttendanceDto>());

        var start = string.IsNullOrEmpty(startDate) 
            ? DateOnly.FromDateTime(DateTime.UtcNow.AddDays(-30)) 
            : DateOnly.Parse(startDate);
        var end = string.IsNullOrEmpty(endDate) 
            ? DateOnly.FromDateTime(DateTime.UtcNow) 
            : DateOnly.Parse(endDate);

        var history = await _attendanceService.GetMyHistoryAsync(employeeId.Value, start, end);
        return Ok(history.Select(MapToDto));
    }

    #endregion

    #region HR Admin Functions

    // GET /api/hr/attendance
    [HttpGet]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<PagedResultDto<AttendanceDto>>> GetAll([FromQuery] AttendanceFilterRequest filter)
    {
        var companyId = GetCompanyId();
        
        var result = await _attendanceService.GetAllAsync(companyId, new AttendanceFilter(
            filter.Date != null ? DateOnly.Parse(filter.Date) : null,
            filter.StartDate != null ? DateOnly.Parse(filter.StartDate) : null,
            filter.EndDate != null ? DateOnly.Parse(filter.EndDate) : null,
            filter.EmployeeId,
            filter.DepartmentId,
            filter.Status,
            filter.FlagsOnly ?? false,
            filter.Page ?? 1,
            filter.PageSize ?? 25
        ));

        return Ok(new PagedResultDto<AttendanceDto>
        {
            Items = result.Items.Select(MapToDto).ToList(),
            TotalCount = result.TotalCount,
            Page = result.Page,
            PageSize = result.PageSize,
            TotalPages = result.TotalPages
        });
    }

    // GET /api/hr/attendance/summary
    [HttpGet("summary")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<object>> GetSummary(
        [FromQuery] string startDate,
        [FromQuery] string endDate,
        [FromQuery] int? departmentId)
    {
        var companyId = GetCompanyId();
        var start = DateOnly.Parse(startDate);
        var end = DateOnly.Parse(endDate);
        
        var summary = await _attendanceService.GetSummaryAsync(companyId, start, end, departmentId);
        return Ok(summary);
    }

    // PUT /api/hr/attendance/{id}
    [HttpPut("{id}")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<AttendanceDto>> Update(int id, [FromBody] UpdateAttendanceRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        try
        {
            DateTimeOffset? checkIn = null;
            DateTimeOffset? checkOut = null;
            
            if (!string.IsNullOrEmpty(request.CheckInTime))
                checkIn = DateTimeOffset.Parse(request.CheckInTime);
            if (!string.IsNullOrEmpty(request.CheckOutTime))
                checkOut = DateTimeOffset.Parse(request.CheckOutTime);

            var attendance = await _attendanceService.UpdateAsync(
                id, companyId, checkIn, checkOut, request.Status, request.Notes, userId);

            return Ok(MapToDto(attendance));
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // POST /api/hr/attendance/manual
    [HttpPost("manual")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<ActionResult<AttendanceDto>> CreateManual([FromBody] ManualEntryRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        try
        {
            DateTimeOffset? checkIn = null;
            DateTimeOffset? checkOut = null;
            
            if (!string.IsNullOrEmpty(request.CheckInTime))
                checkIn = DateTimeOffset.Parse(request.CheckInTime);
            if (!string.IsNullOrEmpty(request.CheckOutTime))
                checkOut = DateTimeOffset.Parse(request.CheckOutTime);

            var attendance = await _attendanceService.CreateManualEntryAsync(
                request.EmployeeId, companyId, DateOnly.Parse(request.Date),
                checkIn, checkOut, request.Status, request.Notes, userId);

            return CreatedAtAction(nameof(GetAll), null, MapToDto(attendance));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET /api/hr/attendance/export
    [HttpGet("export")]
    [Authorize(Policy = "HRAdmin")]
    public async Task<IActionResult> Export(
        [FromQuery] string startDate,
        [FromQuery] string endDate,
        [FromQuery] int? departmentId,
        [FromQuery] int? employeeId)
    {
        var companyId = GetCompanyId();
        var start = DateOnly.Parse(startDate);
        var end = DateOnly.Parse(endDate);

        var excelBytes = await _attendanceService.ExportToExcelAsync(companyId, start, end, departmentId, employeeId);
        
        return File(excelBytes, 
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"attendance-report-{start:yyyyMMdd}-{end:yyyyMMdd}.xlsx");
    }

    #endregion

    #region Helpers

    private static AttendanceDto MapToDto(Attendance a)
    {
        return new AttendanceDto
        {
            Id = a.Id,
            EmployeeId = a.EmployeeId,
            EmployeeName = a.Employee?.FullName,
            EmployeeCode = a.Employee?.EmployeeCode,
            Department = a.Employee?.Department?.Name,
            Date = a.Date.ToString("yyyy-MM-dd"),
            CheckInTime = a.CheckInTime?.ToString("HH:mm:ss"),
            CheckOutTime = a.CheckOutTime?.ToString("HH:mm:ss"),
            CheckInTimeUtc = a.CheckInTime?.ToString("o"),
            CheckOutTimeUtc = a.CheckOutTime?.ToString("o"),
            WorkedHours = a.WorkedHours,
            Status = a.Status,
            Notes = a.Notes,
            IsLate = (a.Flags & (int)AttendanceFlags.LateArrival) != 0,
            IsEarlyDeparture = (a.Flags & (int)AttendanceFlags.EarlyDeparture) != 0,
            IsManualEntry = a.IsManualEntry
        };
    }

    #endregion
}

#region DTOs

public class AttendanceFilterRequest
{
    public string? Date { get; set; }
    public string? StartDate { get; set; }
    public string? EndDate { get; set; }
    public int? EmployeeId { get; set; }
    public int? DepartmentId { get; set; }
    public string? Status { get; set; }
    public bool? FlagsOnly { get; set; }
    public int? Page { get; set; }
    public int? PageSize { get; set; }
}

public class AttendanceDto
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public string? EmployeeCode { get; set; }
    public string? Department { get; set; }
    public string Date { get; set; } = string.Empty;
    public string? CheckInTime { get; set; }
    public string? CheckOutTime { get; set; }
    public string? CheckInTimeUtc { get; set; }
    public string? CheckOutTimeUtc { get; set; }
    public decimal? WorkedHours { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public bool IsLate { get; set; }
    public bool IsEarlyDeparture { get; set; }
    public bool IsManualEntry { get; set; }
}

public class UpdateAttendanceRequest
{
    public string? CheckInTime { get; set; }
    public string? CheckOutTime { get; set; }
    public string? Status { get; set; }
    public string? Notes { get; set; }
}

public class ManualEntryRequest
{
    public int EmployeeId { get; set; }
    public string Date { get; set; } = string.Empty;
    public string? CheckInTime { get; set; }
    public string? CheckOutTime { get; set; }
    public string Status { get; set; } = "Present";
    public string? Notes { get; set; }
}

#endregion
