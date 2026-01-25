using LeaveFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeaveFlow.Api.Controllers;

[ApiController]
[Route("api/hr/departments")]
[Authorize(Policy = "HRAdmin")]
public class DepartmentsController : ControllerBase
{
    private readonly IDepartmentService _departmentService;

    public DepartmentsController(IDepartmentService departmentService)
    {
        _departmentService = departmentService;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId")!);

    // GET /api/hr/departments
    [HttpGet]
    public async Task<ActionResult<IEnumerable<DepartmentDto>>> GetAll([FromQuery] bool includeInactive = false)
    {
        var companyId = GetCompanyId();
        var departments = (await _departmentService.GetAllAsync(companyId, includeInactive)).ToList();
        
        var result = departments.Select(d => new DepartmentDto
        {
            Id = d.Id,
            Name = d.Name,
            Code = d.Code,
            ParentId = d.ParentId,
            Level = d.Level,
            EmployeeCount = departments.Where(sub => sub.Path.StartsWith(d.Path)).Sum(sub => sub.Employees.Count),
            IsActive = d.IsActive
        });

        return Ok(result);
    }

    // GET /api/hr/departments/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<DepartmentDetailDto>> GetById(int id)
    {
        var companyId = GetCompanyId();
        var department = await _departmentService.GetByIdAsync(id, companyId);
        
        if (department == null)
            return NotFound();

        return Ok(new DepartmentDetailDto
        {
            Id = department.Id,
            Name = department.Name,
            Code = department.Code,
            ParentId = department.ParentId,
            ParentName = department.Parent?.Name,
            Path = department.Path,
            Level = department.Level,
            Description = department.Description,
            EmployeeCount = department.Employees.Count,
            ChildCount = department.Children.Count,
            IsActive = department.IsActive,
            CreatedAt = department.CreatedAt
        });
    }

    // GET /api/hr/departments/tree
    [HttpGet("tree")]
    [Authorize] // Overrides HRAdmin policy - all authenticated users can view org chart
    public async Task<ActionResult<IEnumerable<OrgTreeNodeDto>>> GetOrgTree(
        [FromQuery] bool includeEmployees = true,
        [FromQuery] int maxDepth = 10)
    {
        var companyId = GetCompanyId();
        var departments = await _departmentService.GetOrgTreeAsync(companyId, includeEmployees, maxDepth);
        
        var result = departments.Select(d => MapToOrgTreeNode(d, includeEmployees));
        return Ok(result);
    }

    // POST /api/hr/departments
    [HttpPost]
    public async Task<ActionResult<DepartmentDto>> Create([FromBody] CreateDepartmentRequest request)
    {
        var companyId = GetCompanyId();
        
        try
        {
            var department = await _departmentService.CreateAsync(
                companyId, 
                request.Name, 
                request.Code, 
                request.ParentId, 
                request.Description);

            return CreatedAtAction(nameof(GetById), new { id = department.Id }, new DepartmentDto
            {
                Id = department.Id,
                Name = department.Name,
                Code = department.Code,
                ParentId = department.ParentId,
                Level = department.Level,
                EmployeeCount = 0,
                IsActive = department.IsActive
            });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT /api/hr/departments/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult<DepartmentDto>> Update(int id, [FromBody] UpdateDepartmentRequest request)
    {
        var companyId = GetCompanyId();
        
        try
        {
            var department = await _departmentService.UpdateAsync(
                id,
                companyId,
                request.Name,
                request.Code,
                request.Description,
                request.IsActive);

            return Ok(new DepartmentDto
            {
                Id = department.Id,
                Name = department.Name,
                Code = department.Code,
                ParentId = department.ParentId,
                Level = department.Level,
                EmployeeCount = department.Employees.Count,
                IsActive = department.IsActive
            });
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // DELETE /api/hr/departments/{id}
    [HttpDelete("{id}")]
    public async Task<ActionResult> Delete(int id)
    {
        var companyId = GetCompanyId();
        
        try
        {
            await _departmentService.DeleteAsync(id, companyId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // POST /api/hr/departments/{id}/move
    [HttpPost("{id}/move")]
    public async Task<ActionResult> Move(int id, [FromBody] MoveDepartmentRequest request)
    {
        var companyId = GetCompanyId();
        
        try
        {
            await _departmentService.MoveAsync(id, companyId, request.NewParentId);
            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // GET /api/hr/departments/{id}/employees
    [HttpGet("{id}/employees")]
    public async Task<ActionResult<IEnumerable<EmployeeSummaryDto>>> GetEmployees(
        int id, 
        [FromQuery] bool includeSubDepartments = false)
    {
        var companyId = GetCompanyId();
        
        try
        {
            var employees = await _departmentService.GetEmployeesAsync(id, companyId, includeSubDepartments);
            
            var result = employees.Select(e => new EmployeeSummaryDto
            {
                Id = e.Id,
                EmployeeCode = e.EmployeeCode,
                FullName = e.FullName,
                Email = e.Email,
                JobTitle = e.JobTitle,
                Status = e.Status,
                ProfilePhotoUrl = e.ProfilePhotoUrl
            });

            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    private static OrgTreeNodeDto MapToOrgTreeNode(Core.Entities.Department department, bool includeEmployees)
    {
        var children = department.Children
            .Where(c => c.IsActive)
            .Select(c => MapToOrgTreeNode(c, includeEmployees))
            .ToList();

        var totalEmployees = department.Employees.Count + children.Sum(c => c.EmployeeCount);

        return new OrgTreeNodeDto
        {
            Id = department.Id,
            Name = department.Name,
            Code = department.Code,
            Level = department.Level,
            EmployeeCount = totalEmployees,
            Employees = includeEmployees ? department.Employees.Select(e => new EmployeeSummaryDto
            {
                Id = e.Id,
                EmployeeCode = e.EmployeeCode,
                FullName = e.FullName,
                Email = e.Email,
                JobTitle = e.JobTitle,
                Status = e.Status,
                ProfilePhotoUrl = e.ProfilePhotoUrl
            }).ToList() : null,
            Children = children
        };
    }
}

#region DTOs

public class DepartmentDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Code { get; set; }
    public int? ParentId { get; set; }
    public int Level { get; set; }
    public int EmployeeCount { get; set; }
    public bool IsActive { get; set; }
}

public class DepartmentDetailDto : DepartmentDto
{
    public string? ParentName { get; set; }
    public string? Description { get; set; }
    public string Path { get; set; } = string.Empty;
    public int ChildCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class OrgTreeNodeDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Code { get; set; }
    public int Level { get; set; }
    public int EmployeeCount { get; set; }
    public List<EmployeeSummaryDto>? Employees { get; set; }
    public List<OrgTreeNodeDto> Children { get; set; } = new();
}

public class EmployeeSummaryDto
{
    public int Id { get; set; }
    public string EmployeeCode { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? Email { get; set; }
    public string? JobTitle { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? ProfilePhotoUrl { get; set; }
}

public class CreateDepartmentRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Code { get; set; }
    public int? ParentId { get; set; }
    public string? Description { get; set; }
}

public class UpdateDepartmentRequest
{
    public string? Name { get; set; }
    public string? Code { get; set; }
    public string? Description { get; set; }
    public bool? IsActive { get; set; }
}

public class MoveDepartmentRequest
{
    public int? NewParentId { get; set; }
}

#endregion
