using SaasFlow.Core.Entities;

namespace SaasFlow.Core.Interfaces;

/// <summary>
/// Service interface for Employee CV management
/// </summary>
public interface ICVService
{
    /// <summary>
    /// Get the CV profile for an employee. Creates one if it doesn't exist.
    /// </summary>
    Task<EmployeeCV> GetCVAsync(int employeeId, int currentUserId);
    
    /// <summary>
    /// Update the CV profile for an employee (upsert)
    /// </summary>
    Task<EmployeeCV> UpdateCVAsync(int employeeId, EmployeeCV cv, int currentUserId);
    
    /// <summary>
    /// Generate PDF bytes for an employee's CV
    /// </summary>
    Task<byte[]> GeneratePdfAsync(int employeeId, int currentUserId);
    
    /// <summary>
    /// Check if the current user can edit the specified employee's CV
    /// </summary>
    Task<bool> CanEditAsync(int employeeId, int currentUserId);
}
