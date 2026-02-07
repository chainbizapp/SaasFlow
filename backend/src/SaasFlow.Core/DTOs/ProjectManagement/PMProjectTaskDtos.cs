using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using SaasFlow.Core.Enums;

namespace SaasFlow.Core.DTOs.ProjectManagement;

/// <summary>
/// DTO for reading a project task (flat structure).
/// </summary>
public class PMProjectTaskDto
{
    public int Id { get; set; }
    public int ProjectId { get; set; }
    public int? ParentTaskId { get; set; }
    public string Path { get; set; } = "/";
    public int Level { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public int Duration { get; set; }
    public int? ResponsibleUserId { get; set; }
    public string ResponsibleUserName { get; set; } = string.Empty;
    public PMTaskStatus Status { get; set; }
    public int Progress { get; set; }
    public int Order { get; set; }
    public bool HasChildren { get; set; }
    public int ChildCount { get; set; }
    public int? LinkedTaskItemId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

/// <summary>
/// DTO for hierarchical task tree (includes nested children).
/// </summary>
public class PMProjectTaskTreeDto : PMProjectTaskDto
{
    public List<PMProjectTaskTreeDto> Children { get; set; } = new();
}

/// <summary>
/// DTO for creating a new project task.
/// </summary>
public class CreatePMProjectTaskDto
{
    public int? ParentTaskId { get; set; }

    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(2000)]
    public string? Description { get; set; }

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    public int? ResponsibleUserId { get; set; }

    public PMTaskStatus Status { get; set; } = PMTaskStatus.Backlog;

    [Range(0, 100)]
    public int Progress { get; set; } = 0;

    public int? Order { get; set; }
}

/// <summary>
/// DTO for updating an existing project task.
/// </summary>
public class UpdatePMProjectTaskDto
{
    public int? ParentTaskId { get; set; }

    [MaxLength(200)]
    public string? Name { get; set; }

    [MaxLength(2000)]
    public string? Description { get; set; }

    public DateTime? StartDate { get; set; }

    public DateTime? EndDate { get; set; }

    public int? ResponsibleUserId { get; set; }

    public PMTaskStatus? Status { get; set; }

    [Range(0, 100)]
    public int? Progress { get; set; }

    public int? Order { get; set; }
}

/// <summary>
/// DTO for quick progress update.
/// </summary>
public class UpdateTaskProgressDto
{
    [Required]
    [Range(0, 100)]
    public int Progress { get; set; }
}
/// <summary>
/// DTO for updating task hierarchy/order (Drag & Drop).
/// </summary>
public class ReorderTasksDto
{
    [Required]
    public List<TaskHierarchyUpdateDto> Updates { get; set; } = new();
}

public class TaskHierarchyUpdateDto
{
    public int TaskId { get; set; }
    public int? ParentId { get; set; }
    public int Order { get; set; }
}
