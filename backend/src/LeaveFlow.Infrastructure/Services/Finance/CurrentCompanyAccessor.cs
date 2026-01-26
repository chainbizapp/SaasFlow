using System.Security.Claims;
using LeaveFlow.Core.Interfaces.Finance;
using Microsoft.AspNetCore.Http;

namespace LeaveFlow.Infrastructure.Services.Finance;

public class CurrentCompanyAccessor : ICurrentCompanyAccessor
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentCompanyAccessor(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public int CompanyId
    {
        get
        {
            var user = _httpContextAccessor.HttpContext?.User;
            if (user == null) return 0;

            // Try to find CompanyId claim. 
            // In typical JWT setup this might be "companyId" or a custom claim.
            // Let's assume standard claim name or custom.
            var claim = user.FindFirst("companyId") ?? user.FindFirst("CompanyId");
            if (claim != null && int.TryParse(claim.Value, out int id))
            {
                return id;
            }
            return 0;
        }
    }

    public Task<bool> HasAccessToCompanyAsync(int companyId)
    {
        // For MVP, if the token says we are company X, we only have access to X.
        // Switching requires getting a new token.
        return Task.FromResult(CompanyId == companyId);
    }
}
