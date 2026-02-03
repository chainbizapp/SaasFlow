using SaasFlow.Core.Entities;
using SaasFlow.Core.Enums;
using SaasFlow.Core.DTOs;

namespace SaasFlow.Core.Interfaces;

#region DTOs

public record EmployeeCreateDto(
    string FullName,
    string Email,
    DateTime HireDate,
    string EmploymentType,
    string? EmployeeCode = null,
    string? Phone = null,
    DateTime? DateOfBirth = null,
    string? Gender = null,
    string? Address = null,
    int? DepartmentId = null,
    string? JobTitle = null,
    string? JobGrade = null,
    int? ManagerId = null,
    int? WorkScheduleId = null,
    // New Fields
    string? RegisteredAddress = null,
    string? FirstNameEn = null,
    string? LastNameEn = null,
    string? FirstNameTh = null,
    string? LastNameTh = null,
    string? ThaiCitizenId = null,
    string? PassportNumber = null,
    DateTime? PassportExpiry = null,
    string? Nationality = null,
    string? MaritalStatus = null,
    DateTime? ProbationEndDate = null,
    Dictionary<string, string>? CustomValues = null
);

public record EmployeeOrgNodeDto(
    int Id,
    string FullName,
    string? JobTitle,
    string? ProfilePhotoUrl,
    int? ManagerId,
    List<EmployeeOrgNodeDto> DirectReports
)
{
    public EmployeeOrgNodeDto() : this(0, "", null, null, null, new List<EmployeeOrgNodeDto>()) { }
}


public record EmployeeUpdateDto(
    string? FullName = null,
    string? Email = null,
    string? Phone = null,
    DateTime? DateOfBirth = null,
    string? Gender = null,
    string? Address = null,
    int? DepartmentId = null,
    string? JobTitle = null,
    string? JobGrade = null,
    string? EmploymentType = null,
    string? Status = null,
    int? ManagerId = null,
    int? WorkScheduleId = null,
    // New Fields
    string? RegisteredAddress = null,
    string? FirstNameEn = null,
    string? LastNameEn = null,
    string? FirstNameTh = null,
    string? LastNameTh = null,
    string? ThaiCitizenId = null,
    string? PassportNumber = null,
    DateTime? PassportExpiry = null,
    string? Nationality = null,
    string? MaritalStatus = null,
    DateTime? ProbationEndDate = null,
    Dictionary<string, string>? CustomValues = null
);

public record OffboardDto(
    string SeparationType,
    DateTime LastWorkingDay,
    string? Notes = null
);

public record TransitionStatusRequest(
    string NewStatus,
    string? Reason = null,
    DateTime? EffectiveDate = null,
    DateTime? ProbationEndDate = null  // Required when transitioning to Probation
);

public record EmployeeListFilter(
    string? Search = null,
    int? DepartmentId = null,
    string? Status = null,
    bool IncludeInactive = false,
    int Page = 1,
    int PageSize = 25,
    string SortBy = "name",
    string SortDir = "asc"
);

public record AttendanceFilter(
    DateOnly? Date = null,
    DateOnly? StartDate = null,
    DateOnly? EndDate = null,
    int? EmployeeId = null,
    int? DepartmentId = null,
    string? Status = null,
    bool FlagsOnly = false,
    int Page = 1,
    int PageSize = 25
);

public record PagedResult<T>(
    IEnumerable<T> Items,
    int TotalCount,
    int Page,
    int PageSize
)
{
    public int TotalPages => (int)Math.Ceiling(TotalCount / (double)PageSize);
}

#endregion

#region IEmployeeService

public interface IEmployeeService
{
    // Employee CRUD
    Task<Employee> CreateAsync(int companyId, EmployeeCreateDto dto, int createdByUserId);
    Task<Employee?> GetByIdAsync(int id, int companyId);
    Task<PagedResult<Employee>> GetAllAsync(int companyId, EmployeeListFilter filter);
    Task<Employee> UpdateAsync(int id, int companyId, EmployeeUpdateDto dto, int updatedByUserId);
    Task OffboardAsync(int id, int companyId, OffboardDto dto, int processedByUserId);
    Task<Employee> TransitionStatusAsync(int id, int companyId, TransitionStatusRequest request, int processedByUserId);
    
    // Employee Code
    Task<string> GetNextEmployeeCodeAsync(int companyId);
    
    // Emergency Contacts
    Task<EmergencyContact> AddEmergencyContactAsync(int employeeId, int companyId, EmergencyContact contact);
    Task<EmergencyContact> UpdateEmergencyContactAsync(int contactId, int companyId, EmergencyContact contact);
    Task DeleteEmergencyContactAsync(int contactId, int companyId);
    Task<IEnumerable<EmergencyContact>> GetEmergencyContactsAsync(int employeeId, int companyId);
    
    // Documents
    Task<EmployeeDocument> UploadDocumentAsync(int employeeId, int companyId, string documentType, 
        string fileName, string storagePath, string? mimeType, long fileSize, int uploadedByUserId, 
        DateTime? expiryDate = null, string? notes = null, int? documentRequirementId = null);
    Task<IEnumerable<EmployeeDocument>> GetDocumentsAsync(int employeeId, int companyId);
    Task DeleteDocumentAsync(int documentId, int companyId);
    Task<int> CheckDocumentExpiryAsync(int companyId);
    
    // Employment History
    Task<IEnumerable<EmploymentHistory>> GetEmploymentHistoryAsync(int employeeId, int companyId);
    
    // Export
    Task<byte[]> ExportToExcelAsync(int companyId, EmployeeListFilter filter);
    
    // Org Chart
    Task<IEnumerable<EmployeeOrgNodeDto>> GetOrgChartAsync(int companyId);

    Task DeleteAsync(int id, int companyId, int deletedByUserId);
}

#endregion

#region IDocumentRequirementService

public interface IDocumentRequirementService
{
    Task<DocumentRequirement> CreateAsync(int companyId, string name, DocumentStage stage, bool isMandatory, string? description = null, string? templatePath = null);
    Task<DocumentRequirement?> GetByIdAsync(int id, int companyId);
    Task<IEnumerable<DocumentRequirement>> GetAllAsync(int companyId, DocumentStage? stage = null, bool includeInactive = false);
    Task<DocumentRequirement> UpdateAsync(int id, int companyId, string? name = null, DocumentStage? stage = null, bool? isMandatory = null, string? description = null, string? templatePath = null, bool? isActive = null);
    Task DeleteAsync(int id, int companyId); // Soft or Hard handled by implementation
    
    // Template Management
    Task<string?> GetTemplatePathAsync(int id, int companyId);
}

#endregion

#region IDepartmentService

public interface IDepartmentService
{
    Task<Department> CreateAsync(int companyId, string name, string? code = null, int? parentId = null, string? description = null);
    Task<Department?> GetByIdAsync(int id, int companyId);
    Task<IEnumerable<Department>> GetAllAsync(int companyId, bool includeInactive = false);
    Task<Department> UpdateAsync(int id, int companyId, string? name = null, string? code = null, string? description = null, bool? isActive = null);
    Task DeleteAsync(int id, int companyId);
    Task MoveAsync(int id, int companyId, int? newParentId);
    
    // Org Tree for visualization
    Task<IEnumerable<Department>> GetOrgTreeAsync(int companyId, bool includeEmployees = true, int maxDepth = 10);
    Task<IEnumerable<Employee>> GetEmployeesAsync(int departmentId, int companyId, bool includeSubDepartments = false);
}

#endregion

#region IAttendanceService

public interface IAttendanceService
{
    // Self-service
    Task<Attendance> CheckInAsync(int employeeId);
    Task<Attendance> CheckOutAsync(int employeeId);
    Task<Attendance?> GetTodayAttendanceAsync(int employeeId);
    Task<IEnumerable<Attendance>> GetMyHistoryAsync(int employeeId, DateOnly startDate, DateOnly endDate);
    
    // HR Management
    Task<PagedResult<Attendance>> GetAllAsync(int companyId, AttendanceFilter filter);
    Task<Attendance> UpdateAsync(int id, int companyId, DateTimeOffset? checkInTime, DateTimeOffset? checkOutTime, 
        string? status, string? notes, int modifiedByUserId);
    Task<Attendance> CreateManualEntryAsync(int employeeId, int companyId, DateOnly date, DateTimeOffset? checkInTime, 
        DateTimeOffset? checkOutTime, string status, string? notes, int createdByUserId);
    
    // Reporting
    Task<object> GetSummaryAsync(int companyId, DateOnly startDate, DateOnly endDate, int? departmentId = null);
    Task<byte[]> ExportToExcelAsync(int companyId, DateOnly startDate, DateOnly endDate, int? departmentId = null, int? employeeId = null);
}

#endregion

#region IWorkScheduleService

public interface IWorkScheduleService
{
    Task<WorkSchedule> CreateAsync(int companyId, string name, TimeOnly startTime, TimeOnly endTime, 
        string workingDays, int breakMinutes = 60, int graceMinutes = 15, bool isNightShift = false);
    Task<WorkSchedule?> GetByIdAsync(int id, int companyId);
    Task<IEnumerable<WorkSchedule>> GetAllAsync(int companyId, bool includeInactive = false);
    Task<WorkSchedule> UpdateAsync(int id, int companyId, string? name = null, TimeOnly? startTime = null, 
        TimeOnly? endTime = null, string? workingDays = null, int? breakMinutes = null, int? graceMinutes = null, 
        bool? isNightShift = null, bool? isActive = null);
    Task DeleteAsync(int id, int companyId);
    
    Task SetDefaultAsync(int id, int companyId);
    Task AssignEmployeesAsync(int id, int companyId, IEnumerable<int> employeeIds, DateOnly? effectiveDate = null);
    Task<IEnumerable<Employee>> GetAssignedEmployeesAsync(int id, int companyId);
    
    // Get default schedule for fallback
    Task<WorkSchedule?> GetDefaultAsync(int companyId);
}

#endregion

#region IHRRequestService

public interface IHRRequestService
{
    // Overtime
    Task<OvertimeRequest> SubmitOvertimeRequestAsync(int employeeId, DateOnly date, decimal expectedHours, string reason);
    Task<IEnumerable<OvertimeRequest>> GetOvertimeRequestsAsync(int employeeId, string? status = null);
    Task<IEnumerable<OvertimeRequest>> GetPendingOTRequestsForApprovalAsync(int approverEmployeeId);
    Task<OvertimeRequest> ApproveOTRequestAsync(int requestId, int approverEmployeeId, string? comments = null);
    Task<OvertimeRequest> RejectOTRequestAsync(int requestId, int approverEmployeeId, string? comments = null);
    Task CancelOTRequestAsync(int requestId, int employeeId);
    
    // WFH
    Task<WFHRequest> SubmitWFHRequestAsync(int employeeId, DateOnly date, string reason);
    Task<IEnumerable<WFHRequest>> GetWFHRequestsAsync(int employeeId, string? status = null);
    Task<IEnumerable<WFHRequest>> GetPendingWFHRequestsForApprovalAsync(int approverEmployeeId);
    Task<WFHRequest> ApproveWFHRequestAsync(int requestId, int approverEmployeeId, string? comments = null);
    Task<WFHRequest> RejectWFHRequestAsync(int requestId, int approverEmployeeId, string? comments = null);
    Task CancelWFHRequestAsync(int requestId, int employeeId);
    
    // Check for approved WFH on date
    Task<bool> HasApprovedWFHAsync(int employeeId, DateOnly date);
}

#endregion

#region ICustomFieldService

public interface ICustomFieldService
{
    Task<CustomFieldDefinition> CreateAsync(int companyId, CreateCustomFieldRequest request);
    Task<CustomFieldDefinition?> GetByIdAsync(int id, int companyId);
    Task<IEnumerable<CustomFieldDefinition>> GetAllAsync(int companyId, string targetEntity = "Employee", bool includeInactive = false);
    Task<CustomFieldDefinition> UpdateAsync(int id, int companyId, UpdateCustomFieldRequest request);
    Task DeleteAsync(int id, int companyId);
}

#endregion
#region IAssetService

public interface IAssetService
{
    Task<AssetAssignment> AssignAsync(int companyId, int employeeId, string assetName, DateTime assignedDate, string? serialNumber = null, string? assetId = null, int? assignedByUserId = null);
    Task<AssetAssignment> ReturnAsync(int id, int companyId, DateTime returnDate, string? returnedCondition = null, AssetStatus status = AssetStatus.Returned);
    Task<IEnumerable<AssetAssignment>> GetByEmployeeAsync(int employeeId, int companyId);
    Task<IEnumerable<AssetAssignment>> GetAllAsync(int companyId, AssetStatus? status = null);
    Task<AssetAssignment> UpdateAsync(int id, int companyId, string? assetName = null, string? serialNumber = null, string? assetId = null, DateTime? assignedDate = null);
    Task DeleteAsync(int id, int companyId);
}

#endregion

#region IChecklistService

public interface IChecklistService
{
    Task<OnboardingChecklist> CreateOnboardingChecklistAsync(int companyId, int employeeId, string type = "Onboarding");
    Task<OnboardingChecklist?> GetByEmployeeAsync(int employeeId, int companyId);
    Task<ChecklistItem> ToggleItemAsync(int itemId, int companyId, bool isCompleted, int? userId = null);
    Task DeleteAsync(int id, int companyId);
}

#endregion
