using Microsoft.EntityFrameworkCore;
using Moq;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Data;
using SaasFlow.Infrastructure.Services;
using Xunit;

namespace SaasFlow.UnitTests;

public class EmployeeServiceTests
{
    private readonly AppDbContext _context;
    private readonly EmployeeService _service;
    private readonly Mock<IAuditService> _auditServiceMock;

    public EmployeeServiceTests()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        _context = new AppDbContext(options);
        _auditServiceMock = new Mock<IAuditService>();

        _service = new EmployeeService(_context, _auditServiceMock.Object);
    }

    [Fact]
    public async Task GetAllAsync_ShouldOnlyReturnEmployeesForGivenCompany()
    {
        // Arrange
        var company1Id = 1;
        var company2Id = 2;

        _context.Companies.Add(new Company { Id = company1Id, Name = "C1", EmployeeIdPrefix = "C1" });
        _context.Companies.Add(new Company { Id = company2Id, Name = "C2", EmployeeIdPrefix = "C2" });

        // Add employees
        _context.Employees.Add(new Employee { Id = 101, CompanyId = company1Id, FullName = "A A", Email = "a@c1.com", EmployeeCode = "C1-001", UserId = 101, HireDate = DateTime.Now });
        _context.Employees.Add(new Employee { Id = 102, CompanyId = company1Id, FullName = "B B", Email = "b@c1.com", EmployeeCode = "C1-002", UserId = 102, HireDate = DateTime.Now });
        _context.Employees.Add(new Employee { Id = 201, CompanyId = company2Id, FullName = "X X", Email = "x@c2.com", EmployeeCode = "C2-001", UserId = 201, HireDate = DateTime.Now });
        
        await _context.SaveChangesAsync();

        // Act
        var result = await _service.GetAllAsync(company1Id, new EmployeeListFilter());

        // Assert
        Assert.Equal(2, result.Items.Count());
        Assert.DoesNotContain(result.Items, e => e.CompanyId == company2Id);
    }
}
