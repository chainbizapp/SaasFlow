using Microsoft.EntityFrameworkCore;
using SaasFlow.Core.DTOs;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Data;

namespace SaasFlow.Infrastructure.Services;

public class CustomFieldService : ICustomFieldService
{
    private readonly AppDbContext _context;

    public CustomFieldService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<CustomFieldDefinition> CreateAsync(int companyId, CreateCustomFieldRequest request)
    {
        // Check if key exists
        var exists = await _context.CustomFieldDefinitions
            .AnyAsync(cf => cf.CompanyId == companyId 
                         && cf.TargetEntity == request.TargetEntity 
                         && cf.Key == request.Key);

        if (exists)
            throw new InvalidOperationException($"A custom field with key '{request.Key}' already exists for {request.TargetEntity}.");

        var entity = new CustomFieldDefinition
        {
            CompanyId = companyId,
            Name = request.Name,
            Key = request.Key,
            FieldType = request.FieldType,
            Options = request.Options, // Assuming pre-validated JSON or plain string
            IsRequired = request.IsRequired,
            TargetEntity = request.TargetEntity,
            IsActive = true
        };

        _context.CustomFieldDefinitions.Add(entity);
        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task<CustomFieldDefinition?> GetByIdAsync(int id, int companyId)
    {
        return await _context.CustomFieldDefinitions
            .FirstOrDefaultAsync(cf => cf.Id == id && cf.CompanyId == companyId);
    }

    public async Task<IEnumerable<CustomFieldDefinition>> GetAllAsync(int companyId, string targetEntity = "Employee", bool includeInactive = false)
    {
        var query = _context.CustomFieldDefinitions
            .Where(cf => cf.CompanyId == companyId && cf.TargetEntity == targetEntity);

        if (!includeInactive)
        {
            query = query.Where(cf => cf.IsActive);
        }

        return await query.ToListAsync();
    }

    public async Task<CustomFieldDefinition> UpdateAsync(int id, int companyId, UpdateCustomFieldRequest request)
    {
        var entity = await GetByIdAsync(id, companyId);
        if (entity == null)
            throw new KeyNotFoundException($"Custom field with ID {id} not found.");

        if (request.Name != null) entity.Name = request.Name;
        if (request.Options != null) entity.Options = request.Options;
        if (request.IsRequired.HasValue) entity.IsRequired = request.IsRequired.Value;
        if (request.IsActive.HasValue) entity.IsActive = request.IsActive.Value;

        await _context.SaveChangesAsync();
        return entity;
    }

    public async Task DeleteAsync(int id, int companyId)
    {
        var entity = await GetByIdAsync(id, companyId);
        if (entity == null)
            throw new KeyNotFoundException($"Custom field with ID {id} not found.");

        _context.CustomFieldDefinitions.Remove(entity);
        await _context.SaveChangesAsync();
    }
}
