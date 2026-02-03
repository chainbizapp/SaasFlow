using Microsoft.EntityFrameworkCore;
using SaasFlow.Core.Entities;
using SaasFlow.Infrastructure.Data;
using Xunit;

namespace SaasFlow.UnitTests;

public class AppDbContextTests
{
    private readonly AppDbContext _context;

    public AppDbContextTests()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        _context = new AppDbContext(options);
    }

    [Fact]
    public async Task AppDbContext_DoesNotApplyGlobalFilter_RequiresManualFiltering()
    {
        // Description: This test confirms that the DbContext does NOT automatically filter by CompanyId.
        // This validates the architectural decision that Services MUST strictly implement manual filtering.
        
        // Arrange
        var company1Id = 1;
        var company2Id = 2;
        _context.Employees.Add(new Employee { Id = 1, CompanyId = company1Id, FullName = "A A", Email = "a@a.com", EmployeeCode = "1", UserId = 1, HireDate = DateTime.Now });
        _context.Employees.Add(new Employee { Id = 2, CompanyId = company2Id, FullName = "B B", Email = "b@b.com", EmployeeCode = "2", UserId = 2, HireDate = DateTime.Now });
        await _context.SaveChangesAsync();

        // Act
        // Accessing DbSet directly without Where clause
        var allEmployees = await _context.Employees.ToListAsync();

        // Assert
        Assert.Equal(2, allEmployees.Count);
    }
}
