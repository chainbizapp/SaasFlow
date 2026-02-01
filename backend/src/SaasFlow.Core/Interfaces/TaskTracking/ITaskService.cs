using SaasFlow.Core.Entities.TaskTracking;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Interfaces.TaskTracking;

public interface ITaskService
{
    Task<TaskItem> CreateAsync(int boardId, int columnId, string objective, string dod, TaskEvidenceType evidenceType, TaskSize size, int ownerId, List<string> tags, DateTime? targetDate = null, DateTime? startDate = null, string? projectName = null);
    Task<TaskItem?> GetByIdAsync(int id);
    Task<IEnumerable<TaskItem>> GetByBoardAsync(int companyId);
    Task<TaskItem> MoveAsync(int taskId, int targetColumnId, int actorId, bool isAdmin, string? blockerReason = null, double? orderIndex = null);
    Task<TaskItem> UpdateAsync(int taskId, string objective, string dod, TaskEvidenceType evidenceType, TaskSize size, int? ownerId, List<string> tags, DateTime? targetDate, DateTime? startDate, string? projectName);
    Task AddEvidenceAsync(int taskId, string type, string value, int uploadedBy);
    Task<Models.TaskTracking.TaskDashboardMetrics> GetDashboardMetricsAsync(int companyId);
    Task<IEnumerable<TaskBoard>> GetBoardsAsync(int companyId);
    Task UpdateColumnWipLimitAsync(int columnId, int wipLimit);
    Task DeleteEvidenceAsync(int taskId, int evidenceId);
    Task<IEnumerable<string>> GetTagsAsync(int companyId);
    Task DeleteTagAsync(string tagName, int companyId);
    Task DeleteAsync(int taskId);
    Task AddNoteAsync(int taskId, string content, int createdBy);
    Task<IEnumerable<Models.TaskTracking.TaskBoardItem>> GetBoardSummaryAsync(int companyId);
    Task<IEnumerable<Models.TaskTracking.TaskActivityLogItem>> GetRecentActivityAsync(int companyId, int count = 20);
}
