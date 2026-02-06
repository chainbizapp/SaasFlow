using SaasFlow.Core.Entities.Sales;
using SaasFlow.Core.Enums;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace SaasFlow.Infrastructure.Services.Sales;

public class ProjectService : IProjectService
{
    private readonly AppDbContext _context;

    public ProjectService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Project?> GetByIdAsync(int id, int companyId)
    {
        return await _context.Projects
            .Include(p => p.Customer)
            .Include(p => p.Quotation)
            .Include(p => p.CreatedBy)
            .FirstOrDefaultAsync(p => p.Id == id && p.CompanyId == companyId);
    }

    public async Task<(IEnumerable<Project> Items, int TotalCount)> GetListAsync(
        int companyId,
        ProjectStatus? status = null,
        int? customerId = null,
        string? search = null,
        int page = 1,
        int pageSize = 20,
        string? sortBy = null,
        bool sortDescending = false,
        bool? showInTaskBoard = null)
    {
        var query = _context.Projects
            .Include(p => p.Customer)
            .Where(p => p.CompanyId == companyId);

        // Filters
        if (status.HasValue)
            query = query.Where(p => p.Status == status.Value);

        if (customerId.HasValue)
            query = query.Where(p => p.CustomerId == customerId.Value);

        if (showInTaskBoard.HasValue)
            query = query.Where(p => p.ShowInTaskBoard == showInTaskBoard.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(p =>
                p.Name.ToLower().Contains(searchLower) ||
                p.Customer.CompanyName.ToLower().Contains(searchLower) ||
                (p.Tags != null && p.Tags.ToLower().Contains(searchLower)));
        }

        var totalCount = await query.CountAsync();

        // Sorting
        query = sortBy?.ToLower() switch
        {
            "name" => sortDescending
                ? query.OrderByDescending(p => p.Name)
                : query.OrderBy(p => p.Name),
            "status" => sortDescending
                ? query.OrderByDescending(p => p.Status)
                : query.OrderBy(p => p.Status),
            "customer" => sortDescending
                ? query.OrderByDescending(p => p.Customer.CompanyName)
                : query.OrderBy(p => p.Customer.CompanyName),
            "value" => sortDescending
                ? query.OrderByDescending(p => p.Value)
                : query.OrderBy(p => p.Value),
            "startdate" => sortDescending
                ? query.OrderByDescending(p => p.StartDate)
                : query.OrderBy(p => p.StartDate),
            _ => query.OrderByDescending(p => p.CreatedAt)
        };

        // Pagination
        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Include(p => p.CreatedBy)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<Project> CreateAsync(Project project)
    {
        project.CreatedAt = DateTime.UtcNow;
        project.Status = ProjectStatus.New;
        
        _context.Projects.Add(project);
        await _context.SaveChangesAsync();
        return project;
    }

    public async Task<Project> UpdateAsync(Project project)
    {
        project.UpdatedAt = DateTime.UtcNow;
        _context.Projects.Update(project);
        await _context.SaveChangesAsync();
        return project;
    }

    public async Task<bool> DeleteAsync(int id, int companyId)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == id && p.CompanyId == companyId);

        if (project == null) return false;

        _context.Projects.Remove(project);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<Project> UpdateStatusAsync(int id, int companyId, ProjectStatus newStatus, int userId)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == id && p.CompanyId == companyId)
            ?? throw new KeyNotFoundException("Project not found");

        project.Status = newStatus;
        project.UpdatedById = userId;
        project.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return project;
    }

    public async Task<Dictionary<ProjectStatus, List<Project>>> GetPipelineAsync(
        int companyId,
        string? search = null,
        int? customerId = null)
    {
        var query = _context.Projects
            .Include(p => p.Customer)
            .Where(p => p.CompanyId == companyId);

        if (customerId.HasValue)
            query = query.Where(p => p.CustomerId == customerId.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(p =>
                p.Name.ToLower().Contains(searchLower) ||
                p.Customer.CompanyName.ToLower().Contains(searchLower));
        }

        var projects = await query.ToListAsync();

        // Group by status
        var result = new Dictionary<ProjectStatus, List<Project>>();

        // Initialize all statuses with empty lists
        foreach (ProjectStatus status in Enum.GetValues(typeof(ProjectStatus)))
        {
            result[status] = new List<Project>();
        }

        // Fill buckets
        foreach (var p in projects)
        {
            if (result.ContainsKey(p.Status))
            {
                result[p.Status].Add(p);
            }
        }

        return result;
    }

    public async Task<IEnumerable<Project>> GetTaskBoardProjectsAsync(int companyId)
    {
        return await _context.Projects
            .Where(p => p.CompanyId == companyId && p.ShowInTaskBoard)
            .OrderBy(p => p.Name)
            .ToListAsync();
    }
}
