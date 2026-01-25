namespace LeaveFlow.Core.Interfaces;

/// <summary>
/// Interface for entities that support audit tracking
/// </summary>
public interface IAuditableEntity
{
    int CreatedById { get; set; }
    DateTime CreatedAt { get; set; }
    int? UpdatedById { get; set; }
    DateTime? UpdatedAt { get; set; }
}

/// <summary>
/// Interface for entities that support soft delete
/// </summary>
public interface ISoftDeletable
{
    bool IsDeleted { get; set; }
    DateTime? DeletedAt { get; set; }
}
