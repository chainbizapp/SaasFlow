using SaasFlow.Core.Entities;

namespace SaasFlow.Core.DTOs;

public record CustomFieldDefinitionDto(
    int Id,
    string Name,
    string Key,
    CustomFieldType FieldType,
    string? Options, // JSON
    bool IsRequired,
    string TargetEntity,
    bool IsActive
);

public record CreateCustomFieldRequest(
    string Name,
    string Key,
    CustomFieldType FieldType,
    string? Options = null,
    bool IsRequired = false,
    string TargetEntity = "Employee"
);

public record UpdateCustomFieldRequest(
    string? Name = null,
    string? Options = null,
    bool? IsRequired = null,
    bool? IsActive = null
);
