using LeaveFlow.Core.Entities;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services;

public class EmployeeService : IEmployeeService
{
    private readonly AppDbContext _context;

    public EmployeeService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Employee> CreateAsync(int companyId, EmployeeCreateDto dto, int createdByUserId)
    {
        // Get next employee code if not provided
        var employeeCode = dto.EmployeeCode ?? await GetNextEmployeeCodeAsync(companyId);

        // Create User first
        var user = new User
        {
            Username = dto.Email.Split('@')[0] + "_" + DateTime.UtcNow.Ticks % 1000,
            Email = dto.Email,
            PasswordHash = "", // Will be set via invitation/reset flow
            FullName = dto.FullName,
            CompanyId = companyId,
            Role = "Employee",
            CreatedAt = DateTime.UtcNow,
            IsEmailVerified = false
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // Create Employee
        var employee = new Employee
        {
            CompanyId = companyId,
            UserId = user.Id,
            EmployeeCode = employeeCode,
            FullName = dto.FullName,
            Email = dto.Email,
            Phone = dto.Phone,
            DateOfBirth = dto.DateOfBirth.HasValue ? DateTime.SpecifyKind(dto.DateOfBirth.Value, DateTimeKind.Utc) : null,
            Gender = dto.Gender,
            Address = dto.Address,
            DepartmentId = dto.DepartmentId,
            JobTitle = dto.JobTitle,
            JobGrade = dto.JobGrade,
            HireDate = DateTime.SpecifyKind(dto.HireDate, DateTimeKind.Utc),
            EmploymentType = dto.EmploymentType,
            Status = "Active",
            ManagerId = dto.ManagerId,
            WorkScheduleId = dto.WorkScheduleId,
            CreatedAt = DateTime.UtcNow
        };

        _context.Employees.Add(employee);
        await _context.SaveChangesAsync();

        // Link user to employee
        user.EmployeeId = employee.Id;

        // Update company's last employee number
        var company = await _context.Companies.FindAsync(companyId);
        if (company != null)
        {
            company.LastEmployeeNumber++;
        }

        // Create initial employment history
        var history = new EmploymentHistory
        {
            EmployeeId = employee.Id,
            ChangeType = "Hired",
            EffectiveDate = DateTime.SpecifyKind(dto.HireDate, DateTimeKind.Utc),
            NewDepartment = employee.Department?.Name,
            NewJobTitle = dto.JobTitle,
// ... separating into chunks for UpdateAsync and OffboardAsync ...

            NewStatus = "Active",
            CreatedByUserId = createdByUserId,
            CreatedAt = DateTime.UtcNow
        };

        _context.EmploymentHistories.Add(history);
        await _context.SaveChangesAsync();

        return employee;
    }

    public async Task<Employee?> GetByIdAsync(int id, int companyId)
    {
        return await _context.Employees
            .Include(e => e.User)
            .Include(e => e.Department)
            .Include(e => e.Manager)
            .Include(e => e.WorkSchedule)
            .Include(e => e.EmergencyContacts)
            .Include(e => e.Documents)
            .FirstOrDefaultAsync(e => e.Id == id && e.CompanyId == companyId);
    }

    public async Task<PagedResult<Employee>> GetAllAsync(int companyId, EmployeeListFilter filter)
    {
        var query = _context.Employees
            .Include(e => e.Department)
            .Where(e => e.CompanyId == companyId);

        // Apply filters
        if (!string.IsNullOrEmpty(filter.Search))
        {
            var search = filter.Search.ToLower();
            query = query.Where(e => 
                e.FullName.ToLower().Contains(search) ||
                e.EmployeeCode.ToLower().Contains(search) ||
                (e.Email != null && e.Email.ToLower().Contains(search)));
        }

        if (filter.DepartmentId.HasValue)
        {
            query = query.Where(e => e.DepartmentId == filter.DepartmentId);
        }

        if (!string.IsNullOrEmpty(filter.Status))
        {
            query = query.Where(e => e.Status == filter.Status);
        }

        if (!filter.IncludeInactive)
        {
            query = query.Where(e => e.Status == "Active");
        }

        // Count total
        var totalCount = await query.CountAsync();

        // Sort
        query = filter.SortBy?.ToLower() switch
        {
            "code" => filter.SortDir == "desc" ? query.OrderByDescending(e => e.EmployeeCode) : query.OrderBy(e => e.EmployeeCode),
            "department" => filter.SortDir == "desc" ? query.OrderByDescending(e => e.Department!.Name) : query.OrderBy(e => e.Department!.Name),
            "hiredate" => filter.SortDir == "desc" ? query.OrderByDescending(e => e.HireDate) : query.OrderBy(e => e.HireDate),
            _ => filter.SortDir == "desc" ? query.OrderByDescending(e => e.FullName) : query.OrderBy(e => e.FullName)
        };

        // Paginate
        var items = await query
            .Skip((filter.Page - 1) * filter.PageSize)
            .Take(filter.PageSize)
            .ToListAsync();

        return new PagedResult<Employee>(items, totalCount, filter.Page, filter.PageSize);
    }

    public async Task<Employee> UpdateAsync(int id, int companyId, EmployeeUpdateDto dto, int updatedByUserId)
    {
        var employee = await _context.Employees
            .Include(e => e.Department)
            .FirstOrDefaultAsync(e => e.Id == id && e.CompanyId == companyId)
            ?? throw new InvalidOperationException("Employee not found");

        // Track changes for history
        var oldDepartment = employee.Department?.Name;
        var oldJobTitle = employee.JobTitle;
        var oldStatus = employee.Status;

        // Update fields
        if (dto.FullName != null) employee.FullName = dto.FullName;
        if (dto.Phone != null) employee.Phone = dto.Phone;
        if (dto.DateOfBirth.HasValue) employee.DateOfBirth = DateTime.SpecifyKind(dto.DateOfBirth.Value, DateTimeKind.Utc);
        if (dto.Gender != null) employee.Gender = dto.Gender;
        if (dto.Address != null) employee.Address = dto.Address;
        if (dto.DepartmentId.HasValue) employee.DepartmentId = dto.DepartmentId == 0 ? null : dto.DepartmentId;
        if (dto.JobTitle != null) employee.JobTitle = dto.JobTitle;
        if (dto.JobGrade != null) employee.JobGrade = dto.JobGrade;
        if (dto.EmploymentType != null) employee.EmploymentType = dto.EmploymentType;
        if (dto.Status != null) employee.Status = dto.Status;
        if (dto.ManagerId.HasValue) employee.ManagerId = dto.ManagerId == 0 ? null : dto.ManagerId;
        if (dto.WorkScheduleId.HasValue) employee.WorkScheduleId = dto.WorkScheduleId == 0 ? null : dto.WorkScheduleId;

        employee.UpdatedAt = DateTime.UtcNow;

        // Reload department for name
        await _context.Entry(employee).Reference(e => e.Department).LoadAsync();
        var newDepartment = employee.Department?.Name;

        // Create employment history if significant changes
        if (oldDepartment != newDepartment || oldJobTitle != dto.JobTitle || oldStatus != dto.Status)
        {
            string changeType = "TitleChange";
            if (oldDepartment != newDepartment) changeType = "Transfer";
            if (oldStatus != dto.Status) changeType = "StatusChange";

            var history = new EmploymentHistory
            {
                EmployeeId = employee.Id,
                ChangeType = changeType,
                EffectiveDate = DateTime.UtcNow,
                PreviousDepartment = oldDepartment,
                NewDepartment = newDepartment,
                PreviousJobTitle = oldJobTitle,
                NewJobTitle = dto.JobTitle ?? oldJobTitle,
                PreviousStatus = oldStatus,
                NewStatus = dto.Status ?? oldStatus,
                CreatedByUserId = updatedByUserId,
                CreatedAt = DateTime.UtcNow
            };

            _context.EmploymentHistories.Add(history);
        }

        await _context.SaveChangesAsync();
        return employee;
    }

    public async Task OffboardAsync(int id, int companyId, OffboardDto dto, int processedByUserId)
    {
        var employee = await _context.Employees
            .Include(e => e.Department)
            .FirstOrDefaultAsync(e => e.Id == id && e.CompanyId == companyId)
            ?? throw new InvalidOperationException("Employee not found");

        var oldStatus = employee.Status;
        employee.Status = "Inactive";
        employee.TerminationDate = DateTime.SpecifyKind(dto.LastWorkingDay, DateTimeKind.Utc);
        employee.UpdatedAt = DateTime.UtcNow;

        // Create termination history
        var history = new EmploymentHistory
        {
            EmployeeId = employee.Id,
            ChangeType = "Terminated",
            EffectiveDate = DateTime.SpecifyKind(dto.LastWorkingDay, DateTimeKind.Utc),
            PreviousStatus = oldStatus,
            NewStatus = "Inactive",
            Notes = $"Separation Type: {dto.SeparationType}. {dto.Notes}",
            CreatedByUserId = processedByUserId,
            CreatedAt = DateTime.UtcNow
        };

        _context.EmploymentHistories.Add(history);
        await _context.SaveChangesAsync();
    }

    public async Task<string> GetNextEmployeeCodeAsync(int companyId)
    {
        var company = await _context.Companies.FindAsync(companyId)
            ?? throw new InvalidOperationException("Company not found");

        var nextNumber = company.LastEmployeeNumber + 1;
        return $"{company.EmployeeIdPrefix}-{nextNumber:D4}";
    }

    public async Task<EmergencyContact> AddEmergencyContactAsync(int employeeId, int companyId, EmergencyContact contact)
    {
        var employee = await _context.Employees
            .Include(e => e.EmergencyContacts)
            .FirstOrDefaultAsync(e => e.Id == employeeId && e.CompanyId == companyId)
            ?? throw new InvalidOperationException("Employee not found");

        if (employee.EmergencyContacts.Count >= 3)
            throw new InvalidOperationException("Maximum 3 emergency contacts allowed");

        // If this is set as primary, unset others
        if (contact.IsPrimary)
        {
            foreach (var ec in employee.EmergencyContacts)
            {
                ec.IsPrimary = false;
            }
        }

        contact.EmployeeId = employeeId;
        contact.CreatedAt = DateTime.UtcNow;

        _context.EmergencyContacts.Add(contact);
        await _context.SaveChangesAsync();

        return contact;
    }

    public async Task<EmergencyContact> UpdateEmergencyContactAsync(int contactId, int companyId, EmergencyContact contact)
    {
        var existing = await _context.EmergencyContacts
            .Include(ec => ec.Employee)
            .FirstOrDefaultAsync(ec => ec.Id == contactId && ec.Employee!.CompanyId == companyId)
            ?? throw new InvalidOperationException("Emergency contact not found");

        existing.Name = contact.Name;
        existing.Relationship = contact.Relationship;
        existing.Phone = contact.Phone;
        existing.AlternatePhone = contact.AlternatePhone;
        existing.IsPrimary = contact.IsPrimary;

        if (contact.IsPrimary)
        {
            var others = await _context.EmergencyContacts
                .Where(ec => ec.EmployeeId == existing.EmployeeId && ec.Id != contactId)
                .ToListAsync();
            foreach (var ec in others)
            {
                ec.IsPrimary = false;
            }
        }

        await _context.SaveChangesAsync();
        return existing;
    }

    public async Task DeleteEmergencyContactAsync(int contactId, int companyId)
    {
        var contact = await _context.EmergencyContacts
            .Include(ec => ec.Employee)
            .FirstOrDefaultAsync(ec => ec.Id == contactId && ec.Employee!.CompanyId == companyId)
            ?? throw new InvalidOperationException("Emergency contact not found");

        _context.EmergencyContacts.Remove(contact);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<EmergencyContact>> GetEmergencyContactsAsync(int employeeId, int companyId)
    {
        return await _context.EmergencyContacts
            .Where(ec => ec.EmployeeId == employeeId)
            .OrderByDescending(ec => ec.IsPrimary)
            .ThenBy(ec => ec.Name)
            .ToListAsync();
    }

    public async Task<EmployeeDocument> UploadDocumentAsync(int employeeId, int companyId, string documentType,
        string fileName, string storagePath, string? mimeType, long fileSize, int uploadedByUserId,
        DateTime? expiryDate = null, string? notes = null, int? documentRequirementId = null)
    {
        var employee = await _context.Employees
            .FirstOrDefaultAsync(e => e.Id == employeeId && e.CompanyId == companyId)
            ?? throw new InvalidOperationException("Employee not found");

        var document = new EmployeeDocument
        {
            EmployeeId = employeeId,
            DocumentType = documentType,
            FileName = fileName,
            StorageReference = storagePath,
            MimeType = mimeType,
            FileSizeBytes = fileSize,
            ExpiryDate = expiryDate.HasValue ? DateTime.SpecifyKind(expiryDate.Value, DateTimeKind.Utc) : null,
            Notes = notes,
            UploadedByUserId = uploadedByUserId,
            UploadedAt = DateTime.UtcNow,
            DocumentRequirementId = documentRequirementId
        };

        _context.EmployeeDocuments.Add(document);
        await _context.SaveChangesAsync();

        return document;
    }

    public async Task<IEnumerable<EmployeeDocument>> GetDocumentsAsync(int employeeId, int companyId)
    {
        return await _context.EmployeeDocuments
            .Where(d => d.EmployeeId == employeeId)
            .OrderByDescending(d => d.UploadedAt)
            .ToListAsync();
    }

    public async Task DeleteDocumentAsync(int documentId, int companyId)
    {
        var document = await _context.EmployeeDocuments
            .Include(d => d.Employee)
            .FirstOrDefaultAsync(d => d.Id == documentId && d.Employee!.CompanyId == companyId)
            ?? throw new InvalidOperationException("Document not found");

        _context.EmployeeDocuments.Remove(document);
        await _context.SaveChangesAsync();
    }

    public async Task<IEnumerable<EmploymentHistory>> GetEmploymentHistoryAsync(int employeeId, int companyId)
    {
        return await _context.EmploymentHistories
            .Include(h => h.CreatedBy)
            .Where(h => h.EmployeeId == employeeId)
            .OrderByDescending(h => h.EffectiveDate)
            .ToListAsync();
    }

    public async Task<byte[]> ExportToExcelAsync(int companyId, EmployeeListFilter filter)
    {
        var result = await GetAllAsync(companyId, filter with { Page = 1, PageSize = int.MaxValue });
        var employees = result.Items;

        using var workbook = new ClosedXML.Excel.XLWorkbook();
        var worksheet = workbook.Worksheets.Add("Employees");

        // Header
        worksheet.Cell(1, 1).Value = "Employee Code";
        worksheet.Cell(1, 2).Value = "Full Name";
        worksheet.Cell(1, 3).Value = "Email";
        worksheet.Cell(1, 4).Value = "Department";
        worksheet.Cell(1, 5).Value = "Job Title";
        worksheet.Cell(1, 6).Value = "Employment Type";
        worksheet.Cell(1, 7).Value = "Manager";
        worksheet.Cell(1, 8).Value = "Status";
        worksheet.Cell(1, 9).Value = "Hire Date";
        worksheet.Cell(1, 10).Value = "Created At";

        var header = worksheet.Range(1, 1, 1, 10);
        header.Style.Font.Bold = true;
        header.Style.Fill.BackgroundColor = ClosedXML.Excel.XLColor.LightGray;

        // Data
        int row = 2;
        foreach (var emp in employees)
        {
            worksheet.Cell(row, 1).Value = emp.EmployeeCode;
            worksheet.Cell(row, 2).Value = emp.FullName;
            worksheet.Cell(row, 3).Value = emp.Email;
            worksheet.Cell(row, 4).Value = emp.Department?.Name;
            worksheet.Cell(row, 5).Value = emp.JobTitle;
            worksheet.Cell(row, 6).Value = emp.EmploymentType;
            worksheet.Cell(row, 7).Value = emp.Manager?.FullName;
            worksheet.Cell(row, 8).Value = emp.Status;
            worksheet.Cell(row, 9).Value = emp.HireDate;
            worksheet.Cell(row, 10).Value = emp.CreatedAt;
            row++;
        }

        worksheet.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }
}
