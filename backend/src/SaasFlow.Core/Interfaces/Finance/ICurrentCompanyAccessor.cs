namespace SaasFlow.Core.Interfaces.Finance;

public interface ICurrentCompanyAccessor
{
    int CompanyId { get; }
    Task<bool> HasAccessToCompanyAsync(int companyId);
}
