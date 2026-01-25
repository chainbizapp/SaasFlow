using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services;

public class DepartmentService : IDepartmentService
{
    private readonly AppDbContext _context;

    public DepartmentService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Department> CreateAsync(int companyId, string name, string? code = null, int? parentId = null, string? description = null)
    {
        // Validate parent exists in same company
        if (parentId.HasValue)
        {
            var parent = await _context.Departments
                .FirstOrDefaultAsync(d => d.Id == parentId.Value && d.CompanyId == companyId);
            if (parent == null)
                throw new InvalidOperationException("Parent department not found");
        }

        var department = new Department
        {
            CompanyId = companyId,
            Name = name,
            Code = code,
            ParentId = parentId,
            Description = description,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        // Calculate path and level
        await UpdatePathAndLevel(department);

        _context.Departments.Add(department);
        await _context.SaveChangesAsync();

        return department;
    }

    public async Task<Department?> GetByIdAsync(int id, int companyId)
    {
        return await _context.Departments
            .Include(d => d.Parent)
            .Include(d => d.Children)
            .Include(d => d.Employees.Where(e => e.Status == "Active"))
            .FirstOrDefaultAsync(d => d.Id == id && d.CompanyId == companyId);
    }

    public async Task<IEnumerable<Department>> GetAllAsync(int companyId, bool includeInactive = false)
    {
        var query = _context.Departments
            .Include(d => d.Employees.Where(e => e.Status == "Active"))
            .Where(d => d.CompanyId == companyId);

        if (!includeInactive)
            query = query.Where(d => d.IsActive);

        return await query
            .OrderBy(d => d.Path)
            .ToListAsync();
    }

    public async Task<Department> UpdateAsync(int id, int companyId, string? name = null, string? code = null, string? description = null, bool? isActive = null)
    {
        var department = await _context.Departments
            .FirstOrDefaultAsync(d => d.Id == id && d.CompanyId == companyId)
            ?? throw new InvalidOperationException("Department not found");

        if (name != null) department.Name = name;
        if (code != null) department.Code = code;
        if (description != null) department.Description = description;
        if (isActive.HasValue) department.IsActive = isActive.Value;

        await _context.SaveChangesAsync();
        return department;
    }

    public async Task DeleteAsync(int id, int companyId)
    {
        var department = await _context.Departments
            .Include(d => d.Children)
            .Include(d => d.Employees)
            .FirstOrDefaultAsync(d => d.Id == id && d.CompanyId == companyId)
            ?? throw new InvalidOperationException("Department not found");

        // Check for active children or employees
        if (department.Children.Any(c => c.IsActive))
            throw new InvalidOperationException("Cannot delete department with active child departments");

        if (department.Employees.Any(e => e.Status == "Active"))
            throw new InvalidOperationException("Cannot delete department with active employees");

        // If no employees and no children at all, hard delete
        if (!department.Employees.Any() && !department.Children.Any())
        {
            _context.Departments.Remove(department);
        }
        else
        {
            // Soft delete
            department.IsActive = false;
        }

        await _context.SaveChangesAsync();
    }

    public async Task MoveAsync(int id, int companyId, int? newParentId)
    {
        var department = await _context.Departments
            .FirstOrDefaultAsync(d => d.Id == id && d.CompanyId == companyId)
            ?? throw new InvalidOperationException("Department not found");

        // Prevent circular reference
        if (newParentId.HasValue)
        {
            var parent = await _context.Departments
                .FirstOrDefaultAsync(d => d.Id == newParentId.Value && d.CompanyId == companyId)
                ?? throw new InvalidOperationException("New parent department not found");

            // Check if new parent is a descendant of this department
            if (parent.Path.StartsWith(department.Path))
                throw new InvalidOperationException("Cannot move department to its own descendant");
        }

        var oldPath = department.Path;
        department.ParentId = newParentId;
        await UpdatePathAndLevel(department);

        // Update all descendants' paths
        var descendants = await _context.Departments
            .Where(d => d.CompanyId == companyId && d.Path.StartsWith(oldPath) && d.Id != id)
            .ToListAsync();

        foreach (var descendant in descendants)
        {
            descendant.Path = department.Path + descendant.Path.Substring(oldPath.Length);
            descendant.Level = descendant.Path.Count(c => c == '/') - 1;
        }

        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<Department>> GetOrgTreeAsync(int companyId, bool includeEmployees = true, int maxDepth = 10)
    {
        var query = _context.Departments
            .Where(d => d.CompanyId == companyId && d.IsActive && d.Level <= maxDepth);

        if (includeEmployees)
        {
            query = query.Include(d => d.Employees.Where(e => e.Status == "Active"));
        }

        var departments = await query
            .OrderBy(d => d.Path)
            .ToListAsync();

        // Return only root departments - children are loaded via navigation
        return departments.Where(d => d.ParentId == null);
    }

    public async Task<IEnumerable<Employee>> GetEmployeesAsync(int departmentId, int companyId, bool includeSubDepartments = false)
    {
        var department = await _context.Departments
            .FirstOrDefaultAsync(d => d.Id == departmentId && d.CompanyId == companyId)
            ?? throw new InvalidOperationException("Department not found");

        IQueryable<Employee> query;

        if (includeSubDepartments)
        {
            // Get all departments in subtree
            var departmentIds = await _context.Departments
                .Where(d => d.CompanyId == companyId && d.Path.StartsWith(department.Path))
                .Select(d => d.Id)
                .ToListAsync();

            query = _context.Employees
                .Where(e => e.CompanyId == companyId && e.DepartmentId.HasValue && departmentIds.Contains(e.DepartmentId.Value));
        }
        else
        {
            query = _context.Employees
                .Where(e => e.DepartmentId == departmentId && e.CompanyId == companyId);
        }

        return await query
            .Where(e => e.Status == "Active")
            .OrderBy(e => e.FullName)
            .ToListAsync();
    }

    private async Task UpdatePathAndLevel(Department department)
    {
        if (department.ParentId.HasValue)
        {
            var parent = await _context.Departments
                .FirstOrDefaultAsync(d => d.Id == department.ParentId.Value);
            
            if (parent != null)
            {
                // Temporary path until we have the ID
                department.Path = parent.Path;
                department.Level = parent.Level + 1;
            }
        }
        else
        {
            department.Path = "/";
            department.Level = 0;
        }

        // After save, update path with actual ID
        if (department.Id > 0)
        {
            if (department.ParentId.HasValue)
            {
                var parent = await _context.Departments
                    .FirstOrDefaultAsync(d => d.Id == department.ParentId.Value);
                department.Path = $"{parent?.Path}{department.Id}/";
            }
            else
            {
                department.Path = $"/{department.Id}/";
            }
        }
    }
}
