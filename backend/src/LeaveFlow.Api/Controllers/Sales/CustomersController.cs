using LeaveFlow.Core.Entities.Sales;
using LeaveFlow.Core.Enums;
using LeaveFlow.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace LeaveFlow.Api.Controllers.Sales;

[ApiController]
[Route("api/sales/customers")]
[Authorize(Policy = "Sales")]
public class CustomersController : ControllerBase
{
    private readonly ICustomerService _customerService;
    private readonly ILogger<CustomersController> _logger;

    public CustomersController(ICustomerService customerService, ILogger<CustomersController> logger)
    {
        _customerService = customerService;
        _logger = logger;
    }

    private int GetCompanyId() => int.Parse(User.FindFirstValue("companyId") ?? "0");
    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "0");

    /// <summary>
    /// Get paginated list of customers
    /// </summary>
    [HttpGet]
    public async Task<ActionResult<CustomerListResponse>> GetCustomers(
        [FromQuery] string? search,
        [FromQuery] string? tags,
        [FromQuery] CustomerStage? stage,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? sortBy = null,
        [FromQuery] bool sortDescending = false)
    {
        var companyId = GetCompanyId();
        var (items, totalCount) = await _customerService.GetListAsync(
            companyId, search, tags, stage, page, pageSize, sortBy, sortDescending);

        return Ok(new CustomerListResponse
        {
            Items = items.Select(MapToDto),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize,
            TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
        });
    }

    /// <summary>
    /// Get customer by ID
    /// </summary>
    [HttpGet("{id}")]
    public async Task<ActionResult<CustomerDto>> GetCustomer(int id)
    {
        var customer = await _customerService.GetByIdAsync(id, GetCompanyId());
        if (customer == null)
            return NotFound();

        return Ok(MapToDto(customer));
    }

    /// <summary>
    /// Create a new customer
    /// </summary>
    [HttpPost]
    public async Task<ActionResult<CustomerDto>> CreateCustomer([FromBody] CustomerCreateRequest request)
    {
        var companyId = GetCompanyId();
        var userId = GetUserId();

        var customer = new Customer
        {
            CompanyId = companyId,
            CompanyName = request.CompanyName,
            TaxId = request.TaxId,
            Address = request.Address,
            ContactName = request.ContactName,
            ContactPosition = request.ContactPosition,
            ContactPhone = request.ContactPhone,
            ContactEmail = request.ContactEmail,
            Tags = request.Tags,
            Notes = request.Notes,
            CreatedById = userId
        };

        var created = await _customerService.CreateAsync(customer);
        _logger.LogInformation("Customer {Id} created by user {UserId}", created.Id, userId);

        return CreatedAtAction(nameof(GetCustomer), new { id = created.Id }, MapToDto(created));
    }

    /// <summary>
    /// Update an existing customer
    /// </summary>
    [HttpPut("{id}")]
    public async Task<ActionResult<CustomerDto>> UpdateCustomer(int id, [FromBody] CustomerUpdateRequest request)
    {
        var companyId = GetCompanyId();
        var customer = await _customerService.GetByIdAsync(id, companyId);
        
        if (customer == null)
            return NotFound();

        customer.CompanyName = request.CompanyName;
        customer.TaxId = request.TaxId;
        customer.Address = request.Address;
        customer.ContactName = request.ContactName;
        customer.ContactPosition = request.ContactPosition;
        customer.ContactPhone = request.ContactPhone;
        customer.ContactEmail = request.ContactEmail;
        customer.Tags = request.Tags;
        customer.Notes = request.Notes;
        customer.UpdatedById = GetUserId();

        var updated = await _customerService.UpdateAsync(customer);
        return Ok(MapToDto(updated));
    }

    /// <summary>
    /// Delete (soft delete) a customer
    /// </summary>
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteCustomer(int id)
    {
        var result = await _customerService.DeleteAsync(id, GetCompanyId(), GetUserId());
        if (!result)
            return NotFound();

        return NoContent();
    }

    /// <summary>
    /// Search customers (autocomplete)
    /// </summary>
    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<CustomerSearchResult>>> SearchCustomers(
        [FromQuery] string q,
        [FromQuery] int limit = 10)
    {
        var customers = await _customerService.SearchAsync(GetCompanyId(), q, limit);
        return Ok(customers.Select(c => new CustomerSearchResult
        {
            Id = c.Id,
            CompanyName = c.CompanyName,
            ContactName = c.ContactName
        }));
    }

    /// <summary>
    /// Get customer history (quotations, projects, follow-ups)
    /// </summary>
    [HttpGet("{id}/history")]
    public async Task<ActionResult<CustomerHistoryDto>> GetCustomerHistory(int id)
    {
        var customer = await _customerService.GetByIdAsync(id, GetCompanyId());
        if (customer == null)
            return NotFound();

        var history = await _customerService.GetCustomerHistoryAsync(id, GetCompanyId());
        return Ok(history);
    }

    // Follow-up Reminder endpoints

    /// <summary>
    /// Get follow-up reminders for a customer
    /// </summary>
    [HttpGet("{id}/follow-ups")]
    public async Task<ActionResult<IEnumerable<FollowUpReminderDto>>> GetFollowUps(
        int id,
        [FromQuery] bool includeCompleted = false)
    {
        var reminders = await _customerService.GetFollowUpsAsync(id, GetCompanyId(), includeCompleted);
        return Ok(reminders.Select(MapFollowUpToDto));
    }

    /// <summary>
    /// Add a follow-up reminder
    /// </summary>
    [HttpPost("{id}/follow-ups")]
    public async Task<ActionResult<FollowUpReminderDto>> AddFollowUp(int id, [FromBody] FollowUpCreateRequest request)
    {
        var reminder = new FollowUpReminder
        {
            CustomerId = id,
            CompanyId = GetCompanyId(),
            ScheduledDate = request.ScheduledDate,
            Note = request.Note,
            CreatedById = GetUserId()
        };

        var created = await _customerService.AddFollowUpAsync(reminder);
        return CreatedAtAction(nameof(GetFollowUps), new { id }, MapFollowUpToDto(created));
    }

    /// <summary>
    /// Mark a follow-up as completed
    /// </summary>
    [HttpPost("{customerId}/follow-ups/{reminderId}/complete")]
    public async Task<IActionResult> CompleteFollowUp(int customerId, int reminderId)
    {
        var result = await _customerService.CompleteFollowUpAsync(reminderId, GetCompanyId());
        if (!result)
            return NotFound();

        return NoContent();
    }

    /// <summary>
    /// Delete a follow-up reminder
    /// </summary>
    [HttpDelete("{customerId}/follow-ups/{reminderId}")]
    public async Task<IActionResult> DeleteFollowUp(int customerId, int reminderId)
    {
        var result = await _customerService.DeleteFollowUpAsync(reminderId, GetCompanyId());
        if (!result)
            return NotFound();

        return NoContent();
    }

    // Mapping methods
    private static CustomerDto MapToDto(Customer c) => new()
    {
        Id = c.Id,
        CompanyName = c.CompanyName,
        TaxId = c.TaxId,
        Address = c.Address,
        ContactName = c.ContactName,
        ContactPosition = c.ContactPosition,
        ContactEmail = c.ContactEmail,
        Stage = c.Stage,
        Industry = c.Industry,
        Tags = c.Tags,
        Notes = c.Notes,
        CreatedAt = c.CreatedAt,
        CreatedByName = c.CreatedBy?.FullName,
        UpdatedAt = c.UpdatedAt,
        PendingFollowUpsCount = c.FollowUpReminders?.Count(f => !f.IsCompleted) ?? 0
    };

    private static FollowUpReminderDto MapFollowUpToDto(FollowUpReminder f) => new()
    {
        Id = f.Id,
        CustomerId = f.CustomerId,
        ScheduledDate = f.ScheduledDate,
        Note = f.Note,
        IsCompleted = f.IsCompleted,
        CompletedAt = f.CompletedAt,
        CreatedAt = f.CreatedAt,
        CreatedByName = f.CreatedBy?.FullName
    };
}

// DTOs
public class CustomerDto
{
    public int Id { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string? TaxId { get; set; }
    public string Address { get; set; } = string.Empty;
    public string ContactName { get; set; } = string.Empty;
    public string? ContactPosition { get; set; }
    public string ContactPhone { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public CustomerStage Stage { get; set; }
    public CustomerIndustry Industry { get; set; }
    public string? Tags { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedByName { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public int PendingFollowUpsCount { get; set; }
}

public class CustomerCreateRequest
{
    public required string CompanyName { get; set; }
    public string? TaxId { get; set; }
    public required string Address { get; set; }
    public required string ContactName { get; set; }
    public string? ContactPosition { get; set; }
    public required string ContactPhone { get; set; }
    public required string ContactEmail { get; set; }
    public string? Tags { get; set; }
    public string? Notes { get; set; }
}

public class CustomerUpdateRequest : CustomerCreateRequest { }

public class CustomerListResponse
{
    public IEnumerable<CustomerDto> Items { get; set; } = [];
    public int TotalCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}

public class CustomerSearchResult
{
    public int Id { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string ContactName { get; set; } = string.Empty;
}

public class FollowUpReminderDto
{
    public int Id { get; set; }
    public int CustomerId { get; set; }
    public DateTime ScheduledDate { get; set; }
    public string? Note { get; set; }
    public bool IsCompleted { get; set; }
    public DateTime? CompletedAt { get; set; }
    public DateTime CreatedAt { get; set; }
    public string? CreatedByName { get; set; }
}

public class FollowUpCreateRequest
{
    public DateTime ScheduledDate { get; set; }
    public string? Note { get; set; }
}
