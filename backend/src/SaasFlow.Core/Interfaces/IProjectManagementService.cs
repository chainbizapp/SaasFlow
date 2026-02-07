using SaasFlow.Core.DTOs.ProjectManagement;
using SaasFlow.Core.Entities.ProjectManagement;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.Interfaces;

/// <summary>
/// Service interface for Project Management module operations.
/// </summary>
public interface IProjectManagementService
{
    // ========== Project Operations ==========
    
    /// <summary>
    /// Get a project by ID with tenant validation.
    /// </summary>
    Task<PMProject?> GetProjectByIdAsync(int id, int companyId);

    /// <summary>
    /// List projects with filtering, sorting, and pagination.
    /// </summary>
    Task<(IEnumerable<PMProject> Items, int TotalCount)> GetProjectsAsync(
        int companyId,
        PMProjectStatus? status = null,
        int? ownerId = null,
        string? search = null,
        int page = 1,
        int pageSize = 20,
        string? sortBy = null,
        bool sortDescending = false);

    /// <summary>
    /// Create a new project.
    /// </summary>
    Task<PMProject> CreateProjectAsync(PMProject project);

    /// <summary>
    /// Update an existing project.
    /// </summary>
    Task<PMProject> UpdateProjectAsync(PMProject project);

    /// <summary>
    /// Delete a project and all its tasks (cascade).
    /// </summary>
    Task<bool> DeleteProjectAsync(int id, int companyId);

    // ========== Task Operations ==========

    /// <summary>
    /// Get a task by ID.
    /// </summary>
    Task<PMProjectTask?> GetTaskByIdAsync(int id);

    /// <summary>
    /// Get all tasks for a project (flat list) with optional filters.
    /// </summary>
    Task<IEnumerable<PMProjectTask>> GetTasksByProjectIdAsync(
        int projectId,
        PMTaskStatus? status = null,
        int? responsibleUserId = null,
        int? level = null);

    /// <summary>
    /// Get tasks for a project as a hierarchical tree.
    /// </summary>
    Task<IEnumerable<PMProjectTask>> GetTaskTreeAsync(int projectId);

    /// <summary>
    /// Create a new task within a project.
    /// </summary>
    Task<PMProjectTask> CreateTaskAsync(PMProjectTask task);

    /// <summary>
    /// Update an existing task.
    /// </summary>
    Task<PMProjectTask> UpdateTaskAsync(PMProjectTask task);

    /// <summary>
    /// Update only the progress of a leaf task (triggers recalculation).
    /// </summary>
    Task<PMProjectTask> UpdateTaskProgressAsync(int taskId, int progress);

    /// <summary>
    /// Delete a task and its children (cascade).
    /// </summary>
    Task<bool> DeleteTaskAsync(int id);

    // ========== Progress Calculation ==========

    /// <summary>
    /// Recalculate progress for a task and propagate up the hierarchy.
    /// </summary>
    Task RecalculateProgressAsync(int taskId);

    /// <summary>
    /// Recalculate overall progress for a project.
    /// </summary>
    Task RecalculateProjectProgressAsync(int projectId);

    /// <summary>
    /// Update hierarchical order and parents for multiple tasks.
    /// </summary>
    Task UpdateTaskHierarchyAsync(int projectId, IEnumerable<TaskHierarchyUpdateDto> updates);

    // ========== Project Member Operations ==========

    /// <summary>
    /// Get all members of a project.
    /// </summary>
    Task<IEnumerable<PMProjectMember>> GetProjectMembersAsync(int projectId);

    /// <summary>
    /// Add a user as a member of a project.
    /// </summary>
    Task<PMProjectMember> AddProjectMemberAsync(int projectId, int userId, string? role = null);

    /// <summary>
    /// Remove a user from a project's members.
    /// </summary>
    Task<bool> RemoveProjectMemberAsync(int projectId, int userId);
}
