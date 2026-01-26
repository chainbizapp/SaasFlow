namespace LeaveFlow.Core.Interfaces;

public interface ICurrentUserService
{
    string? UserId { get; }
    int CompanyId { get; }
    string? Role { get; }
}
