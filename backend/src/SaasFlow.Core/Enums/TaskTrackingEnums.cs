namespace SaasFlow.Core.Enums;

public enum TaskSize
{
    S = 1,
    M = 2,
    L = 3
}

public enum TaskEvidenceType
{
    Link = 1,
    File = 2,
    Screenshot = 3
}

public enum TaskColumnType
{
    Backlog = 1,
    Ready = 2,
    InProgress = 3,
    Blocked = 4,
    Review = 5,
    Done = 6,
    Custom = 99
}
