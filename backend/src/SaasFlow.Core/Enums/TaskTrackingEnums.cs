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
    InProgress = 2,
    Blocked = 3,
    Review = 4,
    Done = 5,
    Custom = 99
}
