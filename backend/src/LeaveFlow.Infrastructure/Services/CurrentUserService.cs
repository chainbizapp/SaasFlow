using System.Security.Claims;
using LeaveFlow.Core.Interfaces;
using Microsoft.AspNetCore.Http;

namespace LeaveFlow.Infrastructure.Services;

public class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUserService(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public string? UserId => _httpContextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.NameIdentifier);
    
    public int CompanyId => int.TryParse(_httpContextAccessor.HttpContext?.User?.FindFirstValue("companyId"), out var id) ? id : 0;
    
    public string? Role => _httpContextAccessor.HttpContext?.User?.FindFirstValue(ClaimTypes.Role);
}
