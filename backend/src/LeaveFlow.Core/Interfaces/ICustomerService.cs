using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;

namespace LeaveFlow.Core.Interfaces;

/// <summary>
/// Service interface for Customer management operations
/// </summary>
public interface ICustomerService
{
    // CRUD Operations
    Task<Customer?> GetByIdAsync(int id, int companyId);
    Task<(IEnumerable<Customer> Items, int TotalCount)> GetListAsync(
        int companyId, 
        string? search = null,
        string? tags = null,
        CustomerStage? stage = null,
        int page = 1, 
        int pageSize = 20,
        string? sortBy = null,
        bool sortDescending = false);
    Task<Customer> CreateAsync(Customer customer);
    Task<Customer> UpdateAsync(Customer customer);
    Task<bool> DeleteAsync(int id, int companyId, int deletedById);
    
    // Search
    Task<IEnumerable<Customer>> SearchAsync(int companyId, string searchTerm, int limit = 10);
    
    // Follow-up Reminders
    Task<FollowUpReminder> AddFollowUpAsync(FollowUpReminder reminder);
    Task<IEnumerable<FollowUpReminder>> GetFollowUpsAsync(int customerId, int companyId, bool includeCompleted = false);
    Task<bool> CompleteFollowUpAsync(int reminderId, int companyId);
    Task<bool> DeleteFollowUpAsync(int reminderId, int companyId);
    
    // Customer History (quotations, projects)
    Task<CustomerHistoryDto> GetCustomerHistoryAsync(int customerId, int companyId);
}

/// <summary>
/// DTO for customer interaction history
/// </summary>
public class CustomerHistoryDto
{
    public int CustomerId { get; set; }
    public int QuotationCount { get; set; }
    public int ProjectCount { get; set; }
    public decimal TotalQuotedValue { get; set; }
    public decimal TotalProjectValue { get; set; }
    public IEnumerable<FollowUpReminder> PendingFollowUps { get; set; } = [];
}
