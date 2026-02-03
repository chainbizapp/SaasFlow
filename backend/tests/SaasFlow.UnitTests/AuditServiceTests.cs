using Microsoft.EntityFrameworkCore;
using SaasFlow.Core.Entities;
using SaasFlow.Infrastructure.Data;
using SaasFlow.Infrastructure.Services;
using Xunit;

namespace SaasFlow.UnitTests;

public class AuditServiceTests
{
    private readonly AppDbContext _context;
    private readonly AuditService _service;

    public AuditServiceTests()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        _context = new AppDbContext(options);
        _service = new AuditService(_context);
    }

    [Fact]
    public async Task GetLogsAsync_ShouldOnlyReturnLogsForGivenCompany()
    {
        // Arrange
        var company1Id = 1;
        var company2Id = 2;

        _context.AuditLogs.Add(new AuditLog { Id = 1, CompanyId = company1Id, EntityName = "E", EntityId = "1", Action = "A", Changes = "{}", PerformedByUserId = 1 });
        _context.AuditLogs.Add(new AuditLog { Id = 2, CompanyId = company2Id, EntityName = "E", EntityId = "2", Action = "A", Changes = "{}", PerformedByUserId = 2 });

        await _context.SaveChangesAsync();

        // Act
        var result = await _service.GetLogsAsync(company1Id);

        // Assert
        Assert.Single(result);
        Assert.Equal(1, result.First().Id);
    }
}
