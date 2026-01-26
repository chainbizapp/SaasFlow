using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace LeaveFlow.Infrastructure.Services.Sales;

/// <summary>
/// Service for Customer management operations
/// </summary>
public class CustomerService : ICustomerService
{
    private readonly AppDbContext _context;

    public CustomerService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Customer?> GetByIdAsync(int id, int companyId)
    {
        return await _context.Customers
            .Include(c => c.CreatedBy)
            .Include(c => c.FollowUpReminders.Where(f => !f.IsCompleted))
            .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == companyId);
    }

    public async Task<(IEnumerable<Customer> Items, int TotalCount)> GetListAsync(
        int companyId,
        string? search = null,
        string? tags = null,
        CustomerStage? stage = null,
        int page = 1,
        int pageSize = 20,
        string? sortBy = null,
        bool sortDescending = false)
    {
        var query = _context.Customers
            .Where(c => c.CompanyId == companyId);

        // Search filter
        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchLower = search.ToLower();
            query = query.Where(c =>
                c.CompanyName.ToLower().Contains(searchLower) ||
                c.ContactName.ToLower().Contains(searchLower) ||
                c.ContactEmail.ToLower().Contains(searchLower) ||
                c.ContactPhone.Contains(searchLower));
        }

        // Tags filter
        if (!string.IsNullOrWhiteSpace(tags))
        {
            query = query.Where(c => c.Tags != null && c.Tags.Contains(tags));
        }

        // Stage filter
        if (stage.HasValue)
        {
            query = query.Where(c => c.Stage == stage.Value);
        }

        var totalCount = await query.CountAsync();

        // Sorting
        query = sortBy?.ToLower() switch
        {
            "companyname" => sortDescending 
                ? query.OrderByDescending(c => c.CompanyName) 
                : query.OrderBy(c => c.CompanyName),
            "contactname" => sortDescending 
                ? query.OrderByDescending(c => c.ContactName) 
                : query.OrderBy(c => c.ContactName),
            "createdat" => sortDescending 
                ? query.OrderByDescending(c => c.CreatedAt) 
                : query.OrderBy(c => c.CreatedAt),
            _ => query.OrderByDescending(c => c.CreatedAt)
        };

        // Pagination
        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Include(c => c.CreatedBy)
            .ToListAsync();

        return (items, totalCount);
    }

    public async Task<Customer> CreateAsync(Customer customer)
    {
        customer.CreatedAt = DateTime.UtcNow;
        _context.Customers.Add(customer);
        await _context.SaveChangesAsync();
        return customer;
    }

    public async Task<Customer> UpdateAsync(Customer customer)
    {
        customer.UpdatedAt = DateTime.UtcNow;
        _context.Customers.Update(customer);
        await _context.SaveChangesAsync();
        return customer;
    }

    public async Task<bool> DeleteAsync(int id, int companyId, int deletedById)
    {
        var customer = await _context.Customers
            .IgnoreQueryFilters() // Include already deleted
            .FirstOrDefaultAsync(c => c.Id == id && c.CompanyId == companyId);

        if (customer == null) return false;

        // Soft delete
        customer.IsDeleted = true;
        customer.DeletedAt = DateTime.UtcNow;
        customer.UpdatedById = deletedById;
        customer.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<IEnumerable<Customer>> SearchAsync(int companyId, string searchTerm, int limit = 10)
    {
        if (string.IsNullOrWhiteSpace(searchTerm))
            return Enumerable.Empty<Customer>();

        var searchLower = searchTerm.ToLower();
        
        return await _context.Customers
            .Where(c => c.CompanyId == companyId &&
                       (c.CompanyName.ToLower().Contains(searchLower) ||
                        c.ContactName.ToLower().Contains(searchLower)))
            .OrderBy(c => c.CompanyName)
            .Take(limit)
            .ToListAsync();
    }

    // Follow-up Reminder methods
    public async Task<FollowUpReminder> AddFollowUpAsync(FollowUpReminder reminder)
    {
        reminder.CreatedAt = DateTime.UtcNow;
        _context.FollowUpReminders.Add(reminder);
        await _context.SaveChangesAsync();
        return reminder;
    }

    public async Task<IEnumerable<FollowUpReminder>> GetFollowUpsAsync(
        int customerId, 
        int companyId, 
        bool includeCompleted = false)
    {
        var query = _context.FollowUpReminders
            .Where(f => f.CustomerId == customerId && f.CompanyId == companyId);

        if (!includeCompleted)
            query = query.Where(f => !f.IsCompleted);

        return await query
            .OrderBy(f => f.ScheduledDate)
            .Include(f => f.CreatedBy)
            .ToListAsync();
    }

    public async Task<bool> CompleteFollowUpAsync(int reminderId, int companyId)
    {
        var reminder = await _context.FollowUpReminders
            .FirstOrDefaultAsync(f => f.Id == reminderId && f.CompanyId == companyId);

        if (reminder == null) return false;

        reminder.IsCompleted = true;
        reminder.CompletedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteFollowUpAsync(int reminderId, int companyId)
    {
        var reminder = await _context.FollowUpReminders
            .FirstOrDefaultAsync(f => f.Id == reminderId && f.CompanyId == companyId);

        if (reminder == null) return false;

        _context.FollowUpReminders.Remove(reminder);
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<CustomerHistoryDto> GetCustomerHistoryAsync(int customerId, int companyId)
    {
        // Note: Quotation and Project queries will be added in Phase 4 (US2)
        // For now, return basic data with placeholder for future integration
        
        var pendingFollowUps = await _context.FollowUpReminders
            .Where(f => f.CustomerId == customerId && 
                       f.CompanyId == companyId && 
                       !f.IsCompleted)
            .OrderBy(f => f.ScheduledDate)
            .ToListAsync();

        return new CustomerHistoryDto
        {
            CustomerId = customerId,
            QuotationCount = 0,  // Will be populated when Quotation entity exists
            ProjectCount = 0,    // Will be populated when Project entity exists
            TotalQuotedValue = 0,
            TotalProjectValue = 0,
            PendingFollowUps = pendingFollowUps
        };
    }
}
