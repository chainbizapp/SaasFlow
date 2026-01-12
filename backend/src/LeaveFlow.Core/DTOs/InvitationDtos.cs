namespace LeaveFlow.Core.DTOs;

public class InvitationDto
{
    public int Id { get; set; }
    public string Token { get; set; } = string.Empty;
    public string? CompanyName { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool IsUsed { get; set; }
    public int CreatedByUserId { get; set; }
    public string Email { get; set; } = string.Empty;
}

public class CreateInvitationResponse
{
    public string InvitationLink { get; set; } = string.Empty;
    public InvitationDto Invitation { get; set; } = null!;
}

public class CreateInvitationRequest
{
    public string Email { get; set; } = string.Empty;
}
