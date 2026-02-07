namespace BuildingBlocks.Core.Interfaces;

public interface ITenantContext
{
    int? TenantId { get; }
    bool IsRootTenant { get; }
}

public interface IMultiTenant
{
    int TenantId { get; set; }
}
