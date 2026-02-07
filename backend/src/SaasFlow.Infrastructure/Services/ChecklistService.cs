using Microsoft.EntityFrameworkCore;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Data;

namespace SaasFlow.Infrastructure.Services;

public class ChecklistService : IChecklistService
{
    private readonly AppDbContext _context;

    public ChecklistService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<OnboardingChecklist> CreateOnboardingChecklistAsync(int companyId, int employeeId, string type = "Onboarding")
    {
        var checklist = new OnboardingChecklist
        {
            CompanyId = companyId,
            EmployeeId = employeeId,
            Title = $"{type} Checklist",
            Status = "Pending",
            CreatedAt = DateTime.UtcNow
        };

        // Add default items based on type
        var items = new List<ChecklistItem>();
        
        if (type == "Onboarding")
        {
            items.Add(new ChecklistItem { Description = "Sign Employment Contract", DependencyType = "Document" });
            items.Add(new ChecklistItem { Description = "Submit National ID / Passport", DependencyType = "Document" });
            items.Add(new ChecklistItem { Description = "Setup Company Email", DependencyType = "Access" });
            items.Add(new ChecklistItem { Description = "Assign Laptop/Equipment", DependencyType = "Asset" });
            items.Add(new ChecklistItem { Description = "Introductory Meeting", DependencyType = "Meeting" });
        }
        else if (type == "Offboarding")
        {
            items.Add(new ChecklistItem { Description = "Return Laptop/Equipment", DependencyType = "Asset" });
            items.Add(new ChecklistItem { Description = "Revoke System Access", DependencyType = "Access" });
            items.Add(new ChecklistItem { Description = "Exit Interview", DependencyType = "Meeting" });
            items.Add(new ChecklistItem { Description = "Final Pay Calculation", DependencyType = "Finance" });
        }

        checklist.Items = items;

        _context.OnboardingChecklists.Add(checklist);
        await _context.SaveChangesAsync();
        return checklist;
    }

    public async Task<OnboardingChecklist?> GetByEmployeeAsync(int employeeId, int companyId)
    {
        return await _context.OnboardingChecklists
            .Include(c => c.Items)
            .Where(c => c.EmployeeId == employeeId && c.CompanyId == companyId)
            .OrderByDescending(c => c.CreatedAt)
            .FirstOrDefaultAsync();
    }

    public async Task<ChecklistItem> ToggleItemAsync(int itemId, int companyId, bool isCompleted, int? userId = null)
    {
        var item = await _context.ChecklistItems
            .Include(i => i.Checklist)
            .FirstOrDefaultAsync(i => i.Id == itemId && i.Checklist!.CompanyId == companyId);

        if (item == null)
            throw new KeyNotFoundException($"Checklist Item {itemId} not found.");

        item.IsCompleted = isCompleted;
        item.CompletedAt = isCompleted ? DateTime.UtcNow : null;
        item.CompletedByUserId = isCompleted ? userId : null;

        await _context.SaveChangesAsync();

        // Update parent progress
        await UpdateChecklistProgressAsync(item.ChecklistId);

        return item;
    }

    private async Task UpdateChecklistProgressAsync(int checklistId)
    {
        var checklist = await _context.OnboardingChecklists
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.Id == checklistId);

        if (checklist == null) return;

        var total = checklist.Items.Count;
        if (total == 0) return;

        var completed = checklist.Items.Count(i => i.IsCompleted);
        checklist.Progress = (int)((double)completed / total * 100);
        
        if (checklist.Progress == 100 && checklist.Status != "Completed")
        {
            checklist.Status = "Completed";
            checklist.CompletedAt = DateTime.UtcNow;
        }
        else if (checklist.Progress < 100 && checklist.Status == "Completed")
        {
            checklist.Status = "Pending";
            checklist.CompletedAt = null;
        }

        await _context.SaveChangesAsync();
    }

    public async Task DeleteAsync(int id, int companyId)
    {
        var checklist = await _context.OnboardingChecklists
            .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == companyId);

        if (checklist != null)
        {
            _context.OnboardingChecklists.Remove(checklist);
            await _context.SaveChangesAsync();
        }
    }
}
