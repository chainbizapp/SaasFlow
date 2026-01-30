using Microsoft.EntityFrameworkCore;
using QuestPDF.Fluent;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Data;
using SaasFlow.Infrastructure.Documents;

namespace SaasFlow.Infrastructure.Services;

/// <summary>
/// Service for Employee CV management (CRUD operations and PDF generation)
/// </summary>
public class CVService : ICVService
{
    private readonly AppDbContext _context;

    public CVService(AppDbContext context)
    {
        _context = context;
    }

    /// <inheritdoc />
    public async Task<EmployeeCV> GetCVAsync(int employeeId, int currentUserId)
    {
        // Verify access
        if (!await CanEditAsync(employeeId, currentUserId))
        {
            throw new UnauthorizedAccessException("You do not have permission to view this CV.");
        }

        // Try to get existing CV
        var cv = await _context.EmployeeCVs
            .Include(c => c.Experiences.OrderBy(e => e.OrderIndex))
            .Include(c => c.Skills)
            .Include(c => c.Educations.OrderBy(e => e.OrderIndex))
            .Include(c => c.Languages)
            .Include(c => c.Employee)
            .FirstOrDefaultAsync(c => c.EmployeeId == employeeId);

        // Create new CV if none exists
        if (cv == null)
        {
            cv = new EmployeeCV
            {
                EmployeeId = employeeId,
                CreatedAt = DateTime.UtcNow
            };
            _context.EmployeeCVs.Add(cv);
            await _context.SaveChangesAsync();
            
            // Reload with Employee
            cv = await _context.EmployeeCVs
                .Include(c => c.Employee)
                .FirstAsync(c => c.Id == cv.Id);
        }

        return cv;
    }

    /// <inheritdoc />
    public async Task<EmployeeCV> UpdateCVAsync(int employeeId, EmployeeCV updatedCV, int currentUserId)
    {
        // Verify access
        if (!await CanEditAsync(employeeId, currentUserId))
        {
            throw new UnauthorizedAccessException("You do not have permission to edit this CV.");
        }

        // Get or create existing CV
        var existingCV = await _context.EmployeeCVs
            .Include(c => c.Experiences)
            .Include(c => c.Skills)
            .Include(c => c.Educations)
            .Include(c => c.Languages)
            .FirstOrDefaultAsync(c => c.EmployeeId == employeeId);

        if (existingCV == null)
        {
            // Create new
            updatedCV.EmployeeId = employeeId;
            updatedCV.CreatedAt = DateTime.UtcNow;
            _context.EmployeeCVs.Add(updatedCV);
        }
        else
        {
            // Update scalar fields
            existingCV.Title = updatedCV.Title;
            existingCV.Summary = updatedCV.Summary;
            existingCV.UpdatedAt = DateTime.UtcNow;

            // Replace child collections (simple approach for MVP)
            _context.CVExperiences.RemoveRange(existingCV.Experiences);
            _context.CVSkills.RemoveRange(existingCV.Skills);
            _context.CVEducations.RemoveRange(existingCV.Educations);
            _context.CVLanguages.RemoveRange(existingCV.Languages);

            foreach (var exp in updatedCV.Experiences)
            {
                exp.Id = 0;
                exp.EmployeeCVId = existingCV.Id;
                _context.CVExperiences.Add(exp);
            }

            foreach (var skill in updatedCV.Skills)
            {
                skill.Id = 0;
                skill.EmployeeCVId = existingCV.Id;
                _context.CVSkills.Add(skill);
            }

            foreach (var edu in updatedCV.Educations)
            {
                edu.Id = 0;
                edu.EmployeeCVId = existingCV.Id;
                _context.CVEducations.Add(edu);
            }

            foreach (var lang in updatedCV.Languages)
            {
                lang.Id = 0;
                lang.EmployeeCVId = existingCV.Id;
                _context.CVLanguages.Add(lang);
            }

            updatedCV = existingCV;
        }

        await _context.SaveChangesAsync();

        // Reload with all includes
        return await GetCVAsync(employeeId, currentUserId);
    }

    /// <inheritdoc />
    public async Task<byte[]> GeneratePdfAsync(int employeeId, int currentUserId)
    {
        // Verify access and get CV data
        var cv = await GetCVAsync(employeeId, currentUserId);
        
        // Generate PDF using QuestPDF
        var document = new CvPdfDocument(cv);
        return document.GeneratePdf();
    }

    /// <inheritdoc />
    public async Task<bool> CanEditAsync(int employeeId, int currentUserId)
    {
        var currentUser = await _context.Users
            .Include(u => u.Employee)
            .FirstOrDefaultAsync(u => u.Id == currentUserId);

        if (currentUser == null)
            return false;

        // HR Admin can edit all
        if (currentUser.Role == "HR" || currentUser.Role == "Admin")
            return true;

        // Employee can only edit their own CV
        if (currentUser.Employee != null && currentUser.Employee.Id == employeeId)
            return true;

        return false;
    }
}
