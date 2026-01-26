using LeaveFlow.Core.DTOs.Finance;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Core.Interfaces.Finance;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/approvals")]
public class FinanceApprovalsController : ControllerBase
{
    private readonly IApprovalService _approvalService;
    private readonly ICurrentUserService _currentUserService;

    public FinanceApprovalsController(IApprovalService approvalService, ICurrentUserService currentUserService)
    {
        _approvalService = approvalService;
        _currentUserService = currentUserService;
    }

    [HttpGet("pending")]
    public async Task<ActionResult<List<PendingApprovalDto>>> GetPending()
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        var result = await _approvalService.GetPendingApprovalsAsync(companyId);
        return Ok(result);
    }

    [HttpPost("submit")]
    public async Task<ActionResult<ApprovalLogDto>> Submit([FromBody] ApprovalActionRequest request)
    {
        var companyId = _currentUserService.CompanyId;
        var userIdStr = _currentUserService.UserId;
        if (companyId == 0 || string.IsNullOrEmpty(userIdStr)) return BadRequest("No context");
        int userId = int.Parse(userIdStr);

        // Parse doc type
        if (!Enum.TryParse<FinanceDocumentType>(request.DocumentType, true, out var type))
             return BadRequest("Invalid document type");

        var result = await _approvalService.SubmitAsync(companyId, type, request.DocumentId, userId, request.Comments);
        return Ok(result);
    }

    [HttpPost("approve")]
    public async Task<ActionResult<ApprovalLogDto>> Approve([FromBody] ApprovalActionRequest request)
    {
        var companyId = _currentUserService.CompanyId;
        var userIdStr = _currentUserService.UserId;
        if (companyId == 0 || string.IsNullOrEmpty(userIdStr)) return BadRequest("No context");
        int userId = int.Parse(userIdStr);

        if (!Enum.TryParse<FinanceDocumentType>(request.DocumentType, true, out var type))
             return BadRequest("Invalid document type");

        var result = await _approvalService.ApproveAsync(companyId, type, request.DocumentId, userId, request.Comments);
        return Ok(result);
    }

    [HttpPost("reject")]
    public async Task<ActionResult<ApprovalLogDto>> Reject([FromBody] ApprovalActionRequest request)
    {
        var companyId = _currentUserService.CompanyId;
        var userIdStr = _currentUserService.UserId;
        if (companyId == 0 || string.IsNullOrEmpty(userIdStr)) return BadRequest("No context");
        int userId = int.Parse(userIdStr);
        
        if (string.IsNullOrWhiteSpace(request.Comments))
            return BadRequest("Rejection reason is required");

        if (!Enum.TryParse<FinanceDocumentType>(request.DocumentType, true, out var type))
             return BadRequest("Invalid document type");

        var result = await _approvalService.RejectAsync(companyId, type, request.DocumentId, userId, request.Comments);
        return Ok(result);
    }

    [HttpGet("audit-trail/{documentType}/{documentId}")]
    public async Task<ActionResult<List<ApprovalLogDto>>> GetAuditTrail(string documentType, int documentId)
    {
        var companyId = _currentUserService.CompanyId;
        if (companyId == 0) return BadRequest("No company context");

        if (!Enum.TryParse<FinanceDocumentType>(documentType, true, out var type))
             return BadRequest("Invalid document type");

        var result = await _approvalService.GetAuditTrailAsync(companyId, type, documentId);
        return Ok(result);
    }
}

public class ApprovalActionRequest
{
    public string DocumentType { get; set; } = string.Empty;
    public int DocumentId { get; set; }
    public string? Comments { get; set; }
}
