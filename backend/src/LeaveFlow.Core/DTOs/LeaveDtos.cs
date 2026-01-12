namespace LeaveFlow.Core.DTOs;

public class LeaveBalanceDto
{
    public int Id { get; set; }
    public string Type { get; set; } = string.Empty;
    public int TotalDays { get; set; }
    public int UsedDays { get; set; }
    public int RemainingDays { get; set; }
}

public class LeaveRequestDto
{
    public int Id { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Type { get; set; } = string.Empty;
    public string? Reason { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool IsHalfDay { get; set; }
    public string? HalfDaySession { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? UserName { get; set; }
}

public class CreateLeaveRequestDto
{
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public string Type { get; set; } = string.Empty;
    public string? Reason { get; set; }
    public bool IsHalfDay { get; set; }
    public string? HalfDaySession { get; set; }
}
