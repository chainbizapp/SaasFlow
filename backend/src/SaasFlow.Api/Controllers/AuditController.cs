using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SaasFlow.Core.Interfaces;

namespace SaasFlow.Api.Controllers;

[ApiController]
[Route("api/audit")]
[Authorize]
public class AuditController : CompanyScopedController
{
    private readonly IAuditService _auditService;

    public AuditController(IAuditService auditService)
    {
        _auditService = auditService;
    }

    [HttpGet]
    public async Task<IActionResult> GetLogs(
        [FromQuery] string? entityName, 
        [FromQuery] string? entityId, 
        [FromQuery] DateTime? fromDate, 
        [FromQuery] DateTime? toDate)
    {
        var logs = await _auditService.GetLogsAsync(CurrentCompanyId, entityName, entityId, fromDate, toDate);
        return Ok(logs);
    }
}
