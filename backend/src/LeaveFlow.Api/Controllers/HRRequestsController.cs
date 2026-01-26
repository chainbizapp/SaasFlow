using LeaveFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeaveFlow.Api.Controllers;

[ApiController]
[Route("api/hr/requests")]
[Authorize]
public class HRRequestsController : ControllerBase
{
    private readonly IHRRequestService _requestService;
    private readonly IEmployeeService _employeeService;

    public HRRequestsController(IHRRequestService requestService, IEmployeeService employeeService)
    {
        _requestService = requestService;
        _employeeService = employeeService;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId")!);
    private int GetUserId() => int.Parse(User.FindFirstValue("userId")!);

    private async Task<int?> GetEmployeeIdAsync()
    {
        var empIdClaim = User.FindFirstValue("employeeId");
        if (!string.IsNullOrEmpty(empIdClaim) && int.TryParse(empIdClaim, out var empId))
            return empId;

        var userId = GetUserId();
        var companyId = GetCompanyId();
        var employees = await _employeeService.GetAllAsync(companyId, 
            new Core.Interfaces.EmployeeListFilter(null, null, null, false, 1, 1000, string.Empty, string.Empty));
        return employees.Items.FirstOrDefault(e => e.UserId == userId)?.Id;
    }

    #region Overtime Requests

    // POST /api/hr/requests/overtime
    [HttpPost("overtime")]
    public async Task<ActionResult<OTRequestDto>> SubmitOT([FromBody] SubmitOTRequest request)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            var otRequest = await _requestService.SubmitOvertimeRequestAsync(
                employeeId.Value, 
                DateOnly.Parse(request.Date), 
                request.ExpectedHours, 
                request.Reason);

            return CreatedAtAction(nameof(GetMyOTRequests), null, MapToOTDto(otRequest));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET /api/hr/requests/overtime/my
    [HttpGet("overtime/my")]
    public async Task<ActionResult<IEnumerable<OTRequestDto>>> GetMyOTRequests([FromQuery] string? status)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return Ok(Array.Empty<OTRequestDto>());

        var requests = await _requestService.GetOvertimeRequestsAsync(employeeId.Value, status);
        return Ok(requests.Select(MapToOTDto));
    }

    // GET /api/hr/requests/overtime/pending
    [HttpGet("overtime/pending")]
    public async Task<ActionResult<IEnumerable<OTRequestDto>>> GetPendingOT()
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return Ok(Array.Empty<OTRequestDto>());

        var requests = await _requestService.GetPendingOTRequestsForApprovalAsync(employeeId.Value);
        return Ok(requests.Select(MapToOTDto));
    }

    // POST /api/hr/requests/overtime/{id}/approve
    [HttpPost("overtime/{id}/approve")]
    public async Task<ActionResult<OTRequestDto>> ApproveOT(int id, [FromBody] ApprovalRequest request)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            var otRequest = await _requestService.ApproveOTRequestAsync(id, employeeId.Value, request.Comments);
            return Ok(MapToOTDto(otRequest));
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // POST /api/hr/requests/overtime/{id}/reject
    [HttpPost("overtime/{id}/reject")]
    public async Task<ActionResult<OTRequestDto>> RejectOT(int id, [FromBody] ApprovalRequest request)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            var otRequest = await _requestService.RejectOTRequestAsync(id, employeeId.Value, request.Comments);
            return Ok(MapToOTDto(otRequest));
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // POST /api/hr/requests/overtime/{id}/cancel
    [HttpPost("overtime/{id}/cancel")]
    public async Task<ActionResult> CancelOT(int id)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            await _requestService.CancelOTRequestAsync(id, employeeId.Value);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    #endregion

    #region WFH Requests

    // POST /api/hr/requests/wfh
    [HttpPost("wfh")]
    public async Task<ActionResult<WFHRequestDto>> SubmitWFH([FromBody] SubmitWFHRequest request)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            var wfhRequest = await _requestService.SubmitWFHRequestAsync(
                employeeId.Value, 
                DateOnly.Parse(request.Date), 
                request.Reason);

            return CreatedAtAction(nameof(GetMyWFHRequests), null, MapToWFHDto(wfhRequest));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET /api/hr/requests/wfh/my
    [HttpGet("wfh/my")]
    public async Task<ActionResult<IEnumerable<WFHRequestDto>>> GetMyWFHRequests([FromQuery] string? status)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return Ok(Array.Empty<WFHRequestDto>());

        var requests = await _requestService.GetWFHRequestsAsync(employeeId.Value, status);
        return Ok(requests.Select(MapToWFHDto));
    }

    // GET /api/hr/requests/wfh/pending
    [HttpGet("wfh/pending")]
    public async Task<ActionResult<IEnumerable<WFHRequestDto>>> GetPendingWFH()
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return Ok(Array.Empty<WFHRequestDto>());

        var requests = await _requestService.GetPendingWFHRequestsForApprovalAsync(employeeId.Value);
        return Ok(requests.Select(MapToWFHDto));
    }

    // POST /api/hr/requests/wfh/{id}/approve
    [HttpPost("wfh/{id}/approve")]
    public async Task<ActionResult<WFHRequestDto>> ApproveWFH(int id, [FromBody] ApprovalRequest request)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            var wfhRequest = await _requestService.ApproveWFHRequestAsync(id, employeeId.Value, request.Comments);
            return Ok(MapToWFHDto(wfhRequest));
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // POST /api/hr/requests/wfh/{id}/reject
    [HttpPost("wfh/{id}/reject")]
    public async Task<ActionResult<WFHRequestDto>> RejectWFH(int id, [FromBody] ApprovalRequest request)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            var wfhRequest = await _requestService.RejectWFHRequestAsync(id, employeeId.Value, request.Comments);
            return Ok(MapToWFHDto(wfhRequest));
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // POST /api/hr/requests/wfh/{id}/cancel
    [HttpPost("wfh/{id}/cancel")]
    public async Task<ActionResult> CancelWFH(int id)
    {
        var employeeId = await GetEmployeeIdAsync();
        if (employeeId == null)
            return BadRequest(new { message = "No employee profile linked to this account" });

        try
        {
            await _requestService.CancelWFHRequestAsync(id, employeeId.Value);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    #endregion

    #region Mappers

    private static OTRequestDto MapToOTDto(Core.Entities.OvertimeRequest r)
    {
        return new OTRequestDto
        {
            Id = r.Id,
            EmployeeId = r.EmployeeId,
            EmployeeName = r.Employee?.FullName,
            EmployeeCode = r.Employee?.EmployeeCode,
            Date = r.OvertimeDate.ToString("yyyy-MM-dd"),
            ExpectedHours = r.ExpectedHours,
            ActualHours = r.ActualHours,
            Reason = r.Reason,
            Status = r.Status,
            ApproverId = r.ApproverId,
            ApproverName = r.Approver?.FullName,
            ApproverComments = r.ApproverComments,
            RequestedAt = r.RequestedAt,
            ApprovedAt = r.ApprovedAt
        };
    }

    private static WFHRequestDto MapToWFHDto(Core.Entities.WFHRequest r)
    {
        return new WFHRequestDto
        {
            Id = r.Id,
            EmployeeId = r.EmployeeId,
            EmployeeName = r.Employee?.FullName,
            EmployeeCode = r.Employee?.EmployeeCode,
            Date = r.WFHDate.ToString("yyyy-MM-dd"),
            Reason = r.Reason,
            Status = r.Status,
            ApproverId = r.ApproverId,
            ApproverName = r.Approver?.FullName,
            ApproverComments = r.ApproverComments,
            RequestedAt = r.RequestedAt,
            ApprovedAt = r.ApprovedAt
        };
    }

    #endregion
}

#region DTOs

public class SubmitOTRequest
{
    public string Date { get; set; } = string.Empty;
    public decimal ExpectedHours { get; set; }
    public string Reason { get; set; } = string.Empty;
}

public class SubmitWFHRequest
{
    public string Date { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
}

public class ApprovalRequest
{
    public string? Comments { get; set; }
}

public class OTRequestDto
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public string? EmployeeCode { get; set; }
    public string Date { get; set; } = string.Empty;
    public decimal ExpectedHours { get; set; }
    public decimal? ActualHours { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int? ApproverId { get; set; }
    public string? ApproverName { get; set; }
    public string? ApproverComments { get; set; }
    public DateTime RequestedAt { get; set; }
    public DateTime? ApprovedAt { get; set; }
}

public class WFHRequestDto
{
    public int Id { get; set; }
    public int EmployeeId { get; set; }
    public string? EmployeeName { get; set; }
    public string? EmployeeCode { get; set; }
    public string Date { get; set; } = string.Empty;
    public string Reason { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int? ApproverId { get; set; }
    public string? ApproverName { get; set; }
    public string? ApproverComments { get; set; }
    public DateTime RequestedAt { get; set; }
    public DateTime? ApprovedAt { get; set; }
}

#endregion
