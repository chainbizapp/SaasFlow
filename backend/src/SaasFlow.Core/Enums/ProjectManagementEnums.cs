namespace SaasFlow.Core.Enums;

/// <summary>
/// Status values for a Project in the Project Management module.
/// </summary>
public enum PMProjectStatus
{
    Draft,
    InProgress,
    OnHold,
    Completed
}

/// <summary>
/// Status values for a ProjectTask in the Project Management module.
/// Aligned with Task Tracking module statuses.
/// </summary>
public enum PMTaskStatus
{
    Backlog = 1,
    InProgress = 2,
    Blocked = 3,
    Review = 4,
    Done = 5
}
