namespace SaasFlow.Core.Interfaces.TaskTracking;

public interface ITaskEvidenceService
{
    Task<string> SaveFileAsync(Stream fileStream, string fileName, int companyId);
    // Retrieval? Not strictly needed for MVP upload.
}
