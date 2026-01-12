using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers;

public abstract class CompanyScopedController : ControllerBase
{
    protected int CurrentUserId
    {
        get
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier) ?? User.FindFirst("sub");
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out var userId))
            {
                throw new UnauthorizedAccessException("User ID not found in token");
            }
            return userId;
        }
    }

    protected int CurrentCompanyId
    {
        get
        {
            var companyIdClaim = User.FindFirst("companyId");
            if (companyIdClaim == null || !int.TryParse(companyIdClaim.Value, out var companyId))
            {
                throw new UnauthorizedAccessException("Company ID not found in token");
            }
            return companyId;
        }
    }
}
