using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services;

public class HRRequestService : IHRRequestService
{
    private readonly AppDbContext _context;

    public HRRequestService(AppDbContext context)
    {
        _context = context;
    }

    #region Overtime Requests

    public async Task<OvertimeRequest> SubmitOvertimeRequestAsync(int employeeId, DateOnly date, decimal expectedHours, string reason)
    {
        var employee = await _context.Employees.FindAsync(employeeId)
            ?? throw new InvalidOperationException("Employee not found");

        var request = new OvertimeRequest
        {
            EmployeeId = employeeId,
            OvertimeDate = date,
            ExpectedHours = expectedHours,
            Reason = reason,
            Status = "Pending",
            RequestedAt = DateTime.UtcNow
        };

        _context.OvertimeRequests.Add(request);
        await _context.SaveChangesAsync();

        return request;
    }

    public async Task<IEnumerable<OvertimeRequest>> GetOvertimeRequestsAsync(int employeeId, string? status = null)
    {
        var query = _context.OvertimeRequests
            .Include(r => r.Approver)
            .Where(r => r.EmployeeId == employeeId);

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(r => r.Status == status);
        }

        return await query
            .OrderByDescending(r => r.RequestedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<OvertimeRequest>> GetPendingOTRequestsForApprovalAsync(int approverEmployeeId)
    {
        // Get direct reports of the approver
        var directReportIds = await _context.Employees
            .Where(e => e.ManagerId == approverEmployeeId)
            .Select(e => e.Id)
            .ToListAsync();

        return await _context.OvertimeRequests
            .Include(r => r.Employee)
            .Where(r => r.Status == "Pending" && directReportIds.Contains(r.EmployeeId))
            .OrderBy(r => r.OvertimeDate)
            .ToListAsync();
    }

    public async Task<OvertimeRequest> ApproveOTRequestAsync(int requestId, int approverEmployeeId, string? comments = null)
    {
        var request = await _context.OvertimeRequests.FindAsync(requestId)
            ?? throw new InvalidOperationException("Request not found");

        request.Status = "Approved";
        request.ApproverId = approverEmployeeId;
        request.ApprovedAt = DateTime.UtcNow;
        request.ApproverComments = comments;

        await _context.SaveChangesAsync();
        return request;
    }

    public async Task<OvertimeRequest> RejectOTRequestAsync(int requestId, int approverEmployeeId, string? comments = null)
    {
        var request = await _context.OvertimeRequests.FindAsync(requestId)
            ?? throw new InvalidOperationException("Request not found");

        request.Status = "Rejected";
        request.ApproverId = approverEmployeeId;
        request.ApprovedAt = DateTime.UtcNow;
        request.ApproverComments = comments;

        await _context.SaveChangesAsync();
        return request;
    }

    public async Task CancelOTRequestAsync(int requestId, int employeeId)
    {
        var request = await _context.OvertimeRequests
            .FirstOrDefaultAsync(r => r.Id == requestId && r.EmployeeId == employeeId)
            ?? throw new InvalidOperationException("Request not found");

        if (request.Status != "Pending")
            throw new InvalidOperationException("Can only cancel pending requests");

        request.Status = "Cancelled";
        await _context.SaveChangesAsync();
    }

    #endregion

    #region WFH Requests

    public async Task<WFHRequest> SubmitWFHRequestAsync(int employeeId, DateOnly date, string reason)
    {
        var employee = await _context.Employees.FindAsync(employeeId)
            ?? throw new InvalidOperationException("Employee not found");

        var request = new WFHRequest
        {
            EmployeeId = employeeId,
            WFHDate = date,
            Reason = reason,
            Status = "Pending",
            RequestedAt = DateTime.UtcNow
        };

        _context.WFHRequests.Add(request);
        await _context.SaveChangesAsync();

        return request;
    }

    public async Task<IEnumerable<WFHRequest>> GetWFHRequestsAsync(int employeeId, string? status = null)
    {
        var query = _context.WFHRequests
            .Include(r => r.Approver)
            .Where(r => r.EmployeeId == employeeId);

        if (!string.IsNullOrEmpty(status))
        {
            query = query.Where(r => r.Status == status);
        }

        return await query
            .OrderByDescending(r => r.RequestedAt)
            .ToListAsync();
    }

    public async Task<IEnumerable<WFHRequest>> GetPendingWFHRequestsForApprovalAsync(int approverEmployeeId)
    {
        var directReportIds = await _context.Employees
            .Where(e => e.ManagerId == approverEmployeeId)
            .Select(e => e.Id)
            .ToListAsync();

        return await _context.WFHRequests
            .Include(r => r.Employee)
            .Where(r => r.Status == "Pending" && directReportIds.Contains(r.EmployeeId))
            .OrderBy(r => r.WFHDate)
            .ToListAsync();
    }

    public async Task<WFHRequest> ApproveWFHRequestAsync(int requestId, int approverEmployeeId, string? comments = null)
    {
        var request = await _context.WFHRequests.FindAsync(requestId)
            ?? throw new InvalidOperationException("Request not found");

        request.Status = "Approved";
        request.ApproverId = approverEmployeeId;
        request.ApprovedAt = DateTime.UtcNow;
        request.ApproverComments = comments;

        await _context.SaveChangesAsync();
        return request;
    }

    public async Task<WFHRequest> RejectWFHRequestAsync(int requestId, int approverEmployeeId, string? comments = null)
    {
        var request = await _context.WFHRequests.FindAsync(requestId)
            ?? throw new InvalidOperationException("Request not found");

        request.Status = "Rejected";
        request.ApproverId = approverEmployeeId;
        request.ApprovedAt = DateTime.UtcNow;
        request.ApproverComments = comments;

        await _context.SaveChangesAsync();
        return request;
    }

    public async Task CancelWFHRequestAsync(int requestId, int employeeId)
    {
        var request = await _context.WFHRequests
            .FirstOrDefaultAsync(r => r.Id == requestId && r.EmployeeId == employeeId)
            ?? throw new InvalidOperationException("Request not found");

        if (request.Status != "Pending")
            throw new InvalidOperationException("Can only cancel pending requests");

        request.Status = "Cancelled";
        await _context.SaveChangesAsync();
    }

    public async Task<bool> HasApprovedWFHAsync(int employeeId, DateOnly date)
    {
        return await _context.WFHRequests
            .AnyAsync(r => r.EmployeeId == employeeId && r.WFHDate == date && r.Status == "Approved");
    }

    #endregion
}
