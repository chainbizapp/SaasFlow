using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace SaasFlow.Infrastructure.Services;

public class EmployeeService : IEmployeeService
{
    private readonly AppDbContext _context;
    private readonly IAuditService _auditService;

    public EmployeeService(AppDbContext context, IAuditService auditService)
    {
        _context = context;
        _auditService = auditService;
    }

    public async Task<Employee> CreateAsync(int companyId, EmployeeCreateDto dto, int createdByUserId)
    {
        // Get next employee code if not provided
        var employeeCode = dto.EmployeeCode ?? await GetNextEmployeeCodeAsync(companyId);

        if (dto.ThaiCitizenId != null) ValidateThaiCitizenId(dto.ThaiCitizenId);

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
            RegisteredAddress = dto.RegisteredAddress,
            FirstNameEn = dto.FirstNameEn,
            LastNameEn = dto.LastNameEn,
            FirstNameTh = dto.FirstNameTh,
            LastNameTh = dto.LastNameTh,
            ThaiCitizenId = dto.ThaiCitizenId,
            PassportNumber = dto.PassportNumber,
            PassportExpiry = dto.PassportExpiry,
            Nationality = dto.Nationality,
            MaritalStatus = dto.MaritalStatus,
            ProbationEndDate = dto.ProbationEndDate,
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

        // Handle Custom Values
        if (dto.CustomValues != null && dto.CustomValues.Count > 0)
        {
            var defs = await _context.CustomFieldDefinitions.Where(d => d.CompanyId == companyId).ToListAsync();
            foreach (var kvp in dto.CustomValues)
            {
                var def = defs.FirstOrDefault(d => d.Key == kvp.Key);
                if (def != null)
                {
                    decimal? valNum = null;
                    DateTime? valDate = null;
                    string? valText = kvp.Value;

                    if (def.FieldType == CustomFieldType.Number && decimal.TryParse(kvp.Value, out var n)) valNum = n;
                    if (def.FieldType == CustomFieldType.Date && DateTime.TryParse(kvp.Value, out var d)) valDate = DateTime.SpecifyKind(d, DateTimeKind.Utc);

                    _context.EmployeeCustomValues.Add(new EmployeeCustomValue
                    {
                        EmployeeId = employee.Id,
                        CustomFieldId = def.Id,
                        ValueText = valText,
                        ValueNumber = valNum,
                        ValueDate = valDate
                    });
                }
            }
            await _context.SaveChangesAsync();
        }

        // Create Leave Balances for all active leave types in the company
        var leaveTypes = await _context.LeaveTypes
            .Where(lt => lt.CompanyId == companyId && lt.IsActive)
            .ToListAsync();

        foreach (var leaveType in leaveTypes)
        {
            _context.LeaveBalances.Add(new LeaveBalance
            {
                UserId = user.Id,
                LeaveTypeId = leaveType.Id,
                TotalDays = leaveType.DefaultDays,
                UsedDays = 0
            });
        }
        await _context.SaveChangesAsync();

        // Audit
        await _auditService.LogAsync("Employee", employee.Id.ToString(), "Create", new { Name = employee.FullName, Code = employee.EmployeeCode }, createdByUserId, companyId);

        return employee;
    }

    public async Task<Employee?> GetByIdAsync(int id, int companyId)
    {
        return await _context.Employees
            .Include(e => e.User)
            .Include(e => e.Department)
            .Include(e => e.Manager)
            .Include(e => e.DirectReports)
            .Include(e => e.WorkSchedule)
            .Include(e => e.EmergencyContacts)
            .Include(e => e.Documents)
            .Include(e => e.CustomValues)
                .ThenInclude(cv => cv.CustomField)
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
        if (dto.ThaiCitizenId != null) ValidateThaiCitizenId(dto.ThaiCitizenId);
        if (dto.Email != null) 
        {
            employee.Email = dto.Email;
            // Also update the User email for login
            var user = await _context.Users.FirstOrDefaultAsync(u => u.EmployeeId == employee.Id);
            if (user != null)
            {
                user.Email = dto.Email;
            }
        }
        if (dto.Phone != null) employee.Phone = dto.Phone;
        if (dto.DateOfBirth.HasValue) employee.DateOfBirth = DateTime.SpecifyKind(dto.DateOfBirth.Value, DateTimeKind.Utc);
        if (dto.Gender != null) employee.Gender = dto.Gender;
        if (dto.Address != null) employee.Address = dto.Address;
        if (dto.DepartmentId.HasValue) employee.DepartmentId = dto.DepartmentId == 0 ? null : dto.DepartmentId;
        if (dto.JobTitle != null) employee.JobTitle = dto.JobTitle;
        if (dto.JobGrade != null) employee.JobGrade = dto.JobGrade;
        if (dto.EmploymentType != null) employee.EmploymentType = dto.EmploymentType;
        if (dto.Status != null) employee.Status = dto.Status;
        if (dto.ManagerId.HasValue) 
        {
            var newManagerId = dto.ManagerId == 0 ? null : dto.ManagerId;
            if (newManagerId != employee.ManagerId)
            {
                await ValidateManagerCycleAsync(employee.Id, newManagerId, companyId);
                employee.ManagerId = newManagerId;
            }
        }
        if (dto.WorkScheduleId.HasValue) employee.WorkScheduleId = dto.WorkScheduleId == 0 ? null : dto.WorkScheduleId;
        
        // New Fields
        if (dto.RegisteredAddress != null) employee.RegisteredAddress = dto.RegisteredAddress;
        if (dto.FirstNameEn != null) employee.FirstNameEn = dto.FirstNameEn;
        if (dto.LastNameEn != null) employee.LastNameEn = dto.LastNameEn;
        if (dto.FirstNameTh != null) employee.FirstNameTh = dto.FirstNameTh;
        if (dto.LastNameTh != null) employee.LastNameTh = dto.LastNameTh;
        if (dto.ThaiCitizenId != null) employee.ThaiCitizenId = dto.ThaiCitizenId;
        if (dto.PassportNumber != null) employee.PassportNumber = dto.PassportNumber;
        if (dto.PassportExpiry.HasValue) employee.PassportExpiry = dto.PassportExpiry;
        if (dto.Nationality != null) employee.Nationality = dto.Nationality;
        if (dto.MaritalStatus != null) employee.MaritalStatus = dto.MaritalStatus;
        if (dto.ProbationEndDate.HasValue) employee.ProbationEndDate = dto.ProbationEndDate;

        employee.UpdatedAt = DateTime.UtcNow;

        // Custom Values
        if (dto.CustomValues != null)
        {
            var defs = await _context.CustomFieldDefinitions.Where(d => d.CompanyId == companyId).ToListAsync();
            await _context.Entry(employee).Collection(e => e.CustomValues).LoadAsync();
            
            foreach (var kvp in dto.CustomValues)
            {
                var def = defs.FirstOrDefault(d => d.Key == kvp.Key);
                if (def == null) continue;

                decimal? valNum = null;
                DateTime? valDate = null;
                string? valText = kvp.Value;

                if (def.FieldType == CustomFieldType.Number && decimal.TryParse(kvp.Value, out var n)) valNum = n;
                if (def.FieldType == CustomFieldType.Date && DateTime.TryParse(kvp.Value, out var d)) valDate = DateTime.SpecifyKind(d, DateTimeKind.Utc);

                var existing = employee.CustomValues.FirstOrDefault(v => v.CustomFieldId == def.Id);
                if (existing != null)
                {
                    existing.ValueText = valText;
                    existing.ValueNumber = valNum;
                    existing.ValueDate = valDate;
                }
                else
                {
                    employee.CustomValues.Add(new EmployeeCustomValue
                    {
                        CustomFieldId = def.Id,
                        ValueText = valText,
                        ValueNumber = valNum,
                        ValueDate = valDate
                    });
                }
            }
        }

        // Audit (Capture changes before save)
        var modifiedProps = _context.Entry(employee).Properties
            .Where(p => p.IsModified && p.Metadata.Name != "UpdatedAt")
            .ToDictionary(p => p.Metadata.Name, p => new { Old = p.OriginalValue, New = p.CurrentValue });
        
        if (modifiedProps.Any())
        {
            await _auditService.LogAsync("Employee", employee.Id.ToString(), "Update", modifiedProps, updatedByUserId, companyId);
        }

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

    public async Task<Employee> TransitionStatusAsync(int id, int companyId, TransitionStatusRequest request, int processedByUserId)
    {
        var employee = await _context.Employees
            .Include(e => e.Department)
            .FirstOrDefaultAsync(e => e.Id == id && e.CompanyId == companyId)
            ?? throw new KeyNotFoundException("Employee not found");

        var oldStatus = employee.Status;
        var newStatus = request.NewStatus;

        // Validate transition rules
        ValidateStatusTransition(oldStatus, newStatus);

        // Handle specific status requirements
        if (newStatus == "Probation" && request.ProbationEndDate == null)
        {
            throw new InvalidOperationException("Probation end date is required when transitioning to Probation status.");
        }

        // Apply the transition
        employee.Status = newStatus;
        employee.UpdatedAt = DateTime.UtcNow;

        if (newStatus == "Probation" && request.ProbationEndDate.HasValue)
        {
            employee.ProbationEndDate = DateTime.SpecifyKind(request.ProbationEndDate.Value, DateTimeKind.Utc);
        }
        else if (newStatus == "Active" && oldStatus == "Probation")
        {
            employee.ProbationStatus = "Passed";
        }

        // Create employment history record
        var effectiveDate = request.EffectiveDate ?? DateTime.UtcNow;
        var history = new EmploymentHistory
        {
            EmployeeId = employee.Id,
            ChangeType = "StatusChange",
            EffectiveDate = DateTime.SpecifyKind(effectiveDate, DateTimeKind.Utc),
            PreviousStatus = oldStatus,
            NewStatus = newStatus,
            Notes = request.Reason,
            CreatedByUserId = processedByUserId,
            CreatedAt = DateTime.UtcNow
        };

        _context.EmploymentHistories.Add(history);

        // Log audit
        await _auditService.LogAsync(
            "Employee",
            employee.Id.ToString(),
            "StatusChange",
            new { PreviousStatus = oldStatus, NewStatus = newStatus, Reason = request.Reason },
            processedByUserId,
            companyId
        );

        await _context.SaveChangesAsync();
        return employee;
    }

    private static void ValidateStatusTransition(string currentStatus, string newStatus)
    {
        // Define valid transitions
        var validTransitions = new Dictionary<string, string[]>
        {
            { "Onboarding", new[] { "Probation", "Active", "Inactive" } },
            { "Probation", new[] { "Active", "Suspended", "Resigned", "Terminated", "Inactive" } },
            { "Active", new[] { "OnLeave", "Suspended", "Resigned", "Terminated", "Inactive" } },
            { "OnLeave", new[] { "Active", "Resigned", "Terminated", "Inactive" } },
            { "Suspended", new[] { "Active", "Resigned", "Terminated", "Inactive" } },
            { "Resigned", new[] { "Inactive" } },
            { "Terminated", new[] { "Inactive" } },
            { "Inactive", new[] { "Active", "Probation" } } // Re-hire scenario
        };

        if (!validTransitions.TryGetValue(currentStatus, out var allowedStatuses))
        {
            throw new InvalidOperationException($"Unknown current status: {currentStatus}");
        }

        if (!allowedStatuses.Contains(newStatus))
        {
            throw new InvalidOperationException($"Invalid transition from '{currentStatus}' to '{newStatus}'. Allowed: {string.Join(", ", allowedStatuses)}");
        }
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

    public async Task<int> CheckDocumentExpiryAsync(int companyId)
    {
        var expiredDocs = await _context.EmployeeDocuments
            .Where(d => d.Employee!.CompanyId == companyId && 
                        d.Status == DocumentLifecycleStatus.Active && 
                        d.ExpiryDate.HasValue && 
                        d.ExpiryDate.Value < DateTime.UtcNow)
            .ToListAsync();

        if (!expiredDocs.Any()) return 0;

        foreach (var doc in expiredDocs)
        {
            doc.Status = DocumentLifecycleStatus.Expired;
        }

        await _context.SaveChangesAsync();
        return expiredDocs.Count;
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
    public async Task<IEnumerable<EmployeeOrgNodeDto>> GetOrgChartAsync(int companyId)
    {
        var employees = await _context.Employees
            .Where(e => e.CompanyId == companyId && (e.Status == "Active" || e.Status == "Probation" || e.Status == "Onboarding"))
            .Select(e => new 
            {
                e.Id,
                e.FullName,
                e.JobTitle,
                e.ProfilePhotoUrl,
                e.ManagerId
            })
            .ToListAsync();

        var nodes = employees.Select(e => new EmployeeOrgNodeDto(
            e.Id, 
            e.FullName, 
            e.JobTitle, 
            e.ProfilePhotoUrl, 
            e.ManagerId, 
            new List<EmployeeOrgNodeDto>()
        )).ToList();

        var lookup = nodes.ToDictionary(n => n.Id);
        var roots = new List<EmployeeOrgNodeDto>();

        foreach (var node in nodes)
        {
            if (node.ManagerId.HasValue && lookup.TryGetValue(node.ManagerId.Value, out var manager))
            {
                manager.DirectReports.Add(node);
            }
            else
            {
                roots.Add(node); // Root or manager not found/inactive
            }
        }

        return roots;
    }

    public async Task DeleteAsync(int id, int companyId, int deletedByUserId)
    {
        var employee = await _context.Employees
            .Include(e => e.User)
            .FirstOrDefaultAsync(e => e.Id == id && e.CompanyId == companyId)
            ?? throw new InvalidOperationException("Employee not found");

        // Audit before deletion
        await _auditService.LogAsync(
            "Employee",
            employee.Id.ToString(),
            "Delete",
            new { Name = employee.FullName, Code = employee.EmployeeCode, Email = employee.Email },
            deletedByUserId,
            companyId
        );

        // Find associated user to delete
        var user = await _context.Users.FirstOrDefaultAsync(u => u.EmployeeId == employee.Id);

        // Remove employee (Must be removed first as it depends on User via UserId)
        _context.Employees.Remove(employee);
        
        // Remove user if exists and linked
        if (user != null)
        {
            _context.Users.Remove(user);
        }

        await _context.SaveChangesAsync();
    }

    private async Task ValidateManagerCycleAsync(int employeeId, int? newManagerId, int companyId)
    {
        if (!newManagerId.HasValue) return;
        if (newManagerId.Value == employeeId) 
            throw new InvalidOperationException("Employee cannot report to themselves.");

        var currentManagerId = newManagerId;
        int depth = 0;
        
        while (currentManagerId.HasValue && depth < 50)
        {
            if (currentManagerId.Value == employeeId)
            {
                throw new InvalidOperationException("Circular reporting line detected.");
            }

            var manager = await _context.Employees
                .AsNoTracking()
                .Where(e => e.Id == currentManagerId.Value && e.CompanyId == companyId)
                .Select(e => new { e.Id, e.ManagerId })
                .FirstOrDefaultAsync();

            if (manager == null) break; 
            currentManagerId = manager.ManagerId;
            depth++;
        }
    }

    private static void ValidateThaiCitizenId(string? citizenId)
    {
        if (string.IsNullOrWhiteSpace(citizenId)) return;
        
        if (citizenId.Length != 13 || !long.TryParse(citizenId, out _))
        {
            throw new InvalidOperationException("Thai Citizen ID must be 13 digits.");
        }

        int sum = 0;
        for (int i = 0; i < 12; i++)
        {
            sum += (citizenId[i] - '0') * (13 - i);
        }

        int checkDigit = (11 - (sum % 11)) % 10;
        if (checkDigit != (citizenId[12] - '0'))
        {
            throw new InvalidOperationException("Invalid Thai Citizen ID checksum.");
        }
    }
}
