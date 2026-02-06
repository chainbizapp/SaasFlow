using SaasFlow.Core.Entities.Sales;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Interfaces;

public interface IProjectService
{
    Task<Project?> GetByIdAsync(int id, int companyId);
    
    Task<(IEnumerable<Project> Items, int TotalCount)> GetListAsync(
        int companyId, 
        ProjectStatus? status = null, 
        int? customerId = null,
        string? search = null,
        int page = 1, 
        int pageSize = 20,
        string? sortBy = null,
        bool sortDescending = false,
        bool? showInTaskBoard = null);
        
    Task<Project> CreateAsync(Project project);
    Task<Project> UpdateAsync(Project project);
    Task<bool> DeleteAsync(int id, int companyId);
    
    // Status update (Pipeline move)
    Task<Project> UpdateStatusAsync(int id, int companyId, ProjectStatus newStatus, int userId);
    
    // Group Projects by Status (for Kanban board)
    // Only returns "active" projects typically (not Archived/Cancelled if we had those, but here we have Completed/OnHold)
    Task<Dictionary<ProjectStatus, List<Project>>> GetPipelineAsync(
        int companyId, 
        string? search = null,
        int? customerId = null);
    
    /// <summary>
    /// Get projects that are visible in the task board (ShowInTaskBoard = true)
    /// </summary>
    Task<IEnumerable<Project>> GetTaskBoardProjectsAsync(int companyId);
}
