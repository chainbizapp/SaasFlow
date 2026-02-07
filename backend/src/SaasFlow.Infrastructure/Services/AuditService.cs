using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Data;

namespace SaasFlow.Infrastructure.Services;

public class AuditService : IAuditService
{
    private readonly AppDbContext _context;

    public AuditService(AppDbContext context)
    {
        _context = context;
    }

    public async Task LogAsync(string entityName, string entityId, string action, object changes, int userId, int companyId)
    {
        var log = new AuditLog
        {
            EntityName = entityName,
            EntityId = entityId,
            Action = action,
            Changes = JsonSerializer.Serialize(changes),
            PerformedByUserId = userId,
            CompanyId = companyId,
            Timestamp = DateTime.UtcNow
        };

        _context.AuditLogs.Add(log);
        await _context.SaveChangesAsync();
    }

    public async Task<List<AuditLog>> GetLogsAsync(int companyId, string? entityName = null, string? entityId = null, DateTime? fromDate = null, DateTime? toDate = null)
    {
        var query = _context.AuditLogs
            .AsNoTracking()
            .Where(l => l.CompanyId == companyId); // Enforce Tenant Isolation

        if (!string.IsNullOrEmpty(entityName))
        {
            query = query.Where(l => l.EntityName == entityName);
        }

        if (!string.IsNullOrEmpty(entityId))
        {
            query = query.Where(l => l.EntityId == entityId);
        }

        if (fromDate.HasValue)
        {
            query = query.Where(l => l.Timestamp >= fromDate.Value);
        }

        if (toDate.HasValue)
        {
            query = query.Where(l => l.Timestamp <= toDate.Value);
        }

        return await query
            .OrderByDescending(l => l.Timestamp)
            .Include(l => l.PerformedBy) // Include user details
            .Take(100) // Limit results
            .ToListAsync();
    }
}
