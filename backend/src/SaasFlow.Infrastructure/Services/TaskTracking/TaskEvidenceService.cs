using SaasFlow.Core.Interfaces.TaskTracking;
using Microsoft.AspNetCore.Hosting;

namespace SaasFlow.Infrastructure.Services.TaskTracking;

public class TaskEvidenceService : ITaskEvidenceService
{
    private readonly IWebHostEnvironment _environment;

    public TaskEvidenceService(IWebHostEnvironment environment)
    {
        _environment = environment;
    }

    public async Task<string> SaveFileAsync(Stream fileStream, string fileName, int companyId)
    {
        // Use standard "uploads" folder for user content, then organize by "evidence" and companyId
        var uploadsDir = Path.Combine(_environment.WebRootPath ?? Path.Combine(_environment.ContentRootPath, "wwwroot"), "uploads", "evidence", companyId.ToString());
        Directory.CreateDirectory(uploadsDir);

        var uniqueFileName = $"{Guid.NewGuid()}_{fileName}";
        var filePath = Path.Combine(uploadsDir, uniqueFileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await fileStream.CopyToAsync(stream);
        }

        // Return relative path accessible via web
        return $"/uploads/evidence/{companyId}/{uniqueFileName}";
    }
}
