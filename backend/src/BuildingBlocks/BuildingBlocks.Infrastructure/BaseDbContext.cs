using BuildingBlocks.Core.Interfaces;
using Microsoft.EntityFrameworkCore;
using System.Reflection;

namespace BuildingBlocks.Infrastructure.Data;

public abstract class BaseDbContext<TContext> : DbContext where TContext : DbContext
{
    private readonly ITenantContext _tenantContext;

    protected BaseDbContext(DbContextOptions<TContext> options, ITenantContext tenantContext) : base(options)
    {
        _tenantContext = tenantContext;
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Auto-apply Query Filter for all IMultiTenant entities
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            if (typeof(IMultiTenant).IsAssignableFrom(entity.ClrType))
            {
                var method = typeof(BaseDbContext<TContext>)
                    .GetMethod(nameof(ConfigureGlobalFilters), BindingFlags.NonPublic | BindingFlags.Instance)
                    ?.MakeGenericMethod(entity.ClrType);
                    
                method?.Invoke(this, new object[] { modelBuilder });
            }
        }
    }

    protected void ConfigureGlobalFilters<TEntity>(ModelBuilder builder) where TEntity : class, IMultiTenant
    {
        // If TenantId is available, filter by it. If not (and logic allows), maybe show nothing or all (depending on IsRootTenant).
        // Here we assume strict isolation if TenantId is present.
        
        if (_tenantContext.TenantId.HasValue)
        {
             builder.Entity<TEntity>().HasQueryFilter(e => e.TenantId == _tenantContext.TenantId.Value);
        }
        else
        {
            // If no tenant context (e.g. background job without context), what to do? 
            // Usually we might disable the filter manually for those scopes.
            // For now, let's filter to ID 0 or throw to prevent leakage, unless IsRootTenant.
            if (!_tenantContext.IsRootTenant)
                builder.Entity<TEntity>().HasQueryFilter(e => false); 
        }
    }
}
