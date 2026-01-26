using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services;

public class DocumentRequirementService : IDocumentRequirementService
{
    private readonly AppDbContext _context;

    public DocumentRequirementService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<DocumentRequirement> CreateAsync(int companyId, string name, DocumentStage stage, bool isMandatory, string? description = null, string? templatePath = null)
    {
        var requirement = new DocumentRequirement
        {
            CompanyId = companyId,
            Name = name,
            Stage = stage,
            IsMandatory = isMandatory,
            Description = description,
            TemplatePath = templatePath
        };

        _context.DocumentRequirements.Add(requirement);
        await _context.SaveChangesAsync();

        return requirement;
    }

    public async Task<DocumentRequirement?> GetByIdAsync(int id, int companyId)
    {
        return await _context.DocumentRequirements
            .FirstOrDefaultAsync(r => r.Id == id && r.CompanyId == companyId);
    }

    public async Task<IEnumerable<DocumentRequirement>> GetAllAsync(int companyId, DocumentStage? stage = null, bool includeInactive = false)
    {
        var query = _context.DocumentRequirements
            .Where(r => r.CompanyId == companyId);

        if (!includeInactive)
        {
            query = query.Where(r => r.IsActive);
        }

        if (stage.HasValue)
        {
            query = query.Where(r => r.Stage == stage.Value);
        }

        return await query
            .OrderBy(r => r.Name)
            .ToListAsync();
    }

    public async Task<DocumentRequirement> UpdateAsync(int id, int companyId, string? name = null, DocumentStage? stage = null, bool? isMandatory = null, string? description = null, string? templatePath = null, bool? isActive = null)
    {
        var requirement = await GetByIdAsync(id, companyId);
        if (requirement == null)
            throw new KeyNotFoundException($"Document Requirement with ID {id} not found.");

        if (name != null) requirement.Name = name;
        if (stage.HasValue) requirement.Stage = stage.Value;
        if (isMandatory.HasValue) requirement.IsMandatory = isMandatory.Value;
        if (description != null) requirement.Description = description;
        if (templatePath != null) requirement.TemplatePath = templatePath == "" ? null : templatePath; // Empty string clears it
        if (isActive.HasValue) requirement.IsActive = isActive.Value;

        await _context.SaveChangesAsync();
        return requirement;
    }

    public async Task DeleteAsync(int id, int companyId)
    {
        var requirement = await GetByIdAsync(id, companyId);
        if (requirement == null)
            throw new KeyNotFoundException($"Document Requirement with ID {id} not found.");

        // Check if used
        var isUsed = await _context.EmployeeDocuments.AnyAsync(ed => ed.DocumentRequirementId == id);

        if (isUsed)
        {
            // Soft delete
            requirement.IsActive = false;
        }
        else
        {
            // Hard delete
            _context.DocumentRequirements.Remove(requirement);
        }

        await _context.SaveChangesAsync();
    }

    public async Task<string?> GetTemplatePathAsync(int id, int companyId)
    {
        var requirement = await GetByIdAsync(id, companyId);
        if (requirement == null) return null;
        return requirement.TemplatePath;
    }
}
