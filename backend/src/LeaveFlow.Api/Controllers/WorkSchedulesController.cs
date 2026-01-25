using LeaveFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeaveFlow.Api.Controllers;

[ApiController]
[Route("api/hr/schedules")]
[Authorize(Policy = "HRAdmin")]
public class WorkSchedulesController : ControllerBase
{
    private readonly IWorkScheduleService _scheduleService;

    public WorkSchedulesController(IWorkScheduleService scheduleService)
    {
        _scheduleService = scheduleService;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId")!);

    // GET /api/hr/schedules
    [HttpGet]
    public async Task<ActionResult<IEnumerable<WorkScheduleDto>>> GetAll([FromQuery] bool includeInactive = false)
    {
        var companyId = GetCompanyId();
        var schedules = await _scheduleService.GetAllAsync(companyId, includeInactive);
        
        var result = schedules.Select(s => new WorkScheduleDto
        {
            Id = s.Id,
            Name = s.Name,
            StartTime = s.StartTime.ToString("HH:mm"),
            EndTime = s.EndTime.ToString("HH:mm"),
            BreakDurationMinutes = s.BreakDurationMinutes,
            GracePeriodMinutes = s.GracePeriodMinutes,
            WorkingDays = s.WorkingDays,
            IsNightShift = s.IsNightShift,
            IsDefault = s.IsDefault,
            IsActive = s.IsActive,
            EmployeeCount = s.Employees.Count
        });

        return Ok(result);
    }

    // GET /api/hr/schedules/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<WorkScheduleDetailDto>> GetById(int id)
    {
        var companyId = GetCompanyId();
        var schedule = await _scheduleService.GetByIdAsync(id, companyId);
        
        if (schedule == null)
            return NotFound();

        // Calculate total worked hours per day
        var workHours = schedule.EndTime.ToTimeSpan() - schedule.StartTime.ToTimeSpan();
        if (schedule.IsNightShift && workHours < TimeSpan.Zero)
        {
            workHours = workHours.Add(TimeSpan.FromHours(24));
        }
        var totalHoursPerDay = (decimal)(workHours.TotalHours - schedule.BreakDurationMinutes / 60.0);

        return Ok(new WorkScheduleDetailDto
        {
            Id = schedule.Id,
            Name = schedule.Name,
            StartTime = schedule.StartTime.ToString("HH:mm"),
            EndTime = schedule.EndTime.ToString("HH:mm"),
            BreakDurationMinutes = schedule.BreakDurationMinutes,
            GracePeriodMinutes = schedule.GracePeriodMinutes,
            WorkingDays = schedule.WorkingDays,
            IsNightShift = schedule.IsNightShift,
            IsDefault = schedule.IsDefault,
            IsActive = schedule.IsActive,
            EmployeeCount = schedule.Employees.Count,
            TotalWorkedHoursPerDay = Math.Round(totalHoursPerDay, 2),
            CreatedAt = schedule.CreatedAt
        });
    }

    // POST /api/hr/schedules
    [HttpPost]
    public async Task<ActionResult<WorkScheduleDto>> Create([FromBody] CreateScheduleRequest request)
    {
        var companyId = GetCompanyId();
        
        if (!TimeOnly.TryParse(request.StartTime, out var startTime))
            return BadRequest(new { message = "Invalid start time format. Use HH:mm" });
            
        if (!TimeOnly.TryParse(request.EndTime, out var endTime))
            return BadRequest(new { message = "Invalid end time format. Use HH:mm" });

        var schedule = await _scheduleService.CreateAsync(
            companyId,
            request.Name,
            startTime,
            endTime,
            request.WorkingDays,
            request.BreakDurationMinutes ?? 60,
            request.GracePeriodMinutes ?? 15,
            request.IsNightShift ?? false);

        return CreatedAtAction(nameof(GetById), new { id = schedule.Id }, new WorkScheduleDto
        {
            Id = schedule.Id,
            Name = schedule.Name,
            StartTime = schedule.StartTime.ToString("HH:mm"),
            EndTime = schedule.EndTime.ToString("HH:mm"),
            BreakDurationMinutes = schedule.BreakDurationMinutes,
            GracePeriodMinutes = schedule.GracePeriodMinutes,
            WorkingDays = schedule.WorkingDays,
            IsNightShift = schedule.IsNightShift,
            IsDefault = schedule.IsDefault,
            IsActive = schedule.IsActive,
            EmployeeCount = 0
        });
    }

    // PUT /api/hr/schedules/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult<WorkScheduleDto>> Update(int id, [FromBody] UpdateScheduleRequest request)
    {
        var companyId = GetCompanyId();
        
        TimeOnly? startTime = null;
        TimeOnly? endTime = null;
        
        if (request.StartTime != null && !TimeOnly.TryParse(request.StartTime, out var st))
            return BadRequest(new { message = "Invalid start time format. Use HH:mm" });
        else if (request.StartTime != null)
            startTime = TimeOnly.Parse(request.StartTime);
            
        if (request.EndTime != null && !TimeOnly.TryParse(request.EndTime, out var et))
            return BadRequest(new { message = "Invalid end time format. Use HH:mm" });
        else if (request.EndTime != null)
            endTime = TimeOnly.Parse(request.EndTime);

        try
        {
            var schedule = await _scheduleService.UpdateAsync(
                id,
                companyId,
                request.Name,
                startTime,
                endTime,
                request.WorkingDays,
                request.BreakDurationMinutes,
                request.GracePeriodMinutes,
                request.IsNightShift,
                request.IsActive);

            return Ok(new WorkScheduleDto
            {
                Id = schedule.Id,
                Name = schedule.Name,
                StartTime = schedule.StartTime.ToString("HH:mm"),
                EndTime = schedule.EndTime.ToString("HH:mm"),
                BreakDurationMinutes = schedule.BreakDurationMinutes,
                GracePeriodMinutes = schedule.GracePeriodMinutes,
                WorkingDays = schedule.WorkingDays,
                IsNightShift = schedule.IsNightShift,
                IsDefault = schedule.IsDefault,
                IsActive = schedule.IsActive,
                EmployeeCount = schedule.Employees.Count
            });
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // DELETE /api/hr/schedules/{id}
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var companyId = GetCompanyId();
        
        try
        {
            await _scheduleService.DeleteAsync(id, companyId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // POST /api/hr/schedules/{id}/set-default
    [HttpPost("{id}/set-default")]
    public async Task<ActionResult> SetDefault(int id)
    {
        var companyId = GetCompanyId();
        
        try
        {
            await _scheduleService.SetDefaultAsync(id, companyId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // POST /api/hr/schedules/{id}/assign
    [HttpPost("{id}/assign")]
    public async Task<ActionResult> AssignEmployees(int id, [FromBody] AssignEmployeesRequest request)
    {
        var companyId = GetCompanyId();
        
        try
        {
            DateOnly? effectiveDate = null;
            if (!string.IsNullOrEmpty(request.EffectiveDate))
            {
                if (!DateOnly.TryParse(request.EffectiveDate, out var date))
                    return BadRequest(new { message = "Invalid effective date format" });
                effectiveDate = date;
            }

            await _scheduleService.AssignEmployeesAsync(id, companyId, request.EmployeeIds, effectiveDate);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // GET /api/hr/schedules/{id}/employees
    [HttpGet("{id}/employees")]
    public async Task<ActionResult<IEnumerable<EmployeeSummaryDto>>> GetEmployees(int id)
    {
        var companyId = GetCompanyId();
        
        try
        {
            var employees = await _scheduleService.GetAssignedEmployeesAsync(id, companyId);
            
            var result = employees.Select(e => new EmployeeSummaryDto
            {
                Id = e.Id,
                EmployeeCode = e.EmployeeCode,
                FullName = e.FullName,
                Email = e.Email,
                JobTitle = e.JobTitle,
                Status = e.Status,
                ProfilePhotoUrl = e.ProfilePhotoUrl
            });

            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}

#region DTOs

public class WorkScheduleDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string StartTime { get; set; } = string.Empty;
    public string EndTime { get; set; } = string.Empty;
    public int BreakDurationMinutes { get; set; }
    public int GracePeriodMinutes { get; set; }
    public string WorkingDays { get; set; } = string.Empty;
    public bool IsNightShift { get; set; }
    public bool IsDefault { get; set; }
    public bool IsActive { get; set; }
    public int EmployeeCount { get; set; }
}

public class WorkScheduleDetailDto : WorkScheduleDto
{
    public decimal TotalWorkedHoursPerDay { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateScheduleRequest
{
    public string Name { get; set; } = string.Empty;
    public string StartTime { get; set; } = string.Empty;
    public string EndTime { get; set; } = string.Empty;
    public string WorkingDays { get; set; } = "Mon,Tue,Wed,Thu,Fri";
    public int? BreakDurationMinutes { get; set; }
    public int? GracePeriodMinutes { get; set; }
    public bool? IsNightShift { get; set; }
}

public class UpdateScheduleRequest
{
    public string? Name { get; set; }
    public string? StartTime { get; set; }
    public string? EndTime { get; set; }
    public string? WorkingDays { get; set; }
    public int? BreakDurationMinutes { get; set; }
    public int? GracePeriodMinutes { get; set; }
    public bool? IsNightShift { get; set; }
    public bool? IsActive { get; set; }
}

public class AssignEmployeesRequest
{
    public List<int> EmployeeIds { get; set; } = new();
    public string? EffectiveDate { get; set; }
}

#endregion
