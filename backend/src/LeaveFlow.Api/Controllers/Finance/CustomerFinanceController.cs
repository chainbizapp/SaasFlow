using LeaveFlow.Core.Entities.Finance;
using LeaveFlow.Core.Interfaces.Finance;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers.Finance;

[Authorize(Policy = "Finance")]
[ApiController]
[Route("api/finance/customer-finance")]
public class CustomerFinanceController : ControllerBase
{
    private readonly ICustomerFinanceInfoService _customerFinanceService;

    public CustomerFinanceController(ICustomerFinanceInfoService customerFinanceService)
    {
        _customerFinanceService = customerFinanceService;
    }

    [HttpGet("by-customer/{customerId}")]
    public async Task<ActionResult<CustomerFinanceInfo>> GetByCustomer(int customerId)
    {
        var info = await _customerFinanceService.GetByCustomerIdAsync(customerId);
        if (info == null)
        {
            // Return defaults if not found, or 404?
            // Usually returns default obj for UI to show
            return Ok(new CustomerFinanceInfo { CustomerId = customerId });
        }
        return Ok(info);
    }

    [HttpPost]
    public async Task<ActionResult<CustomerFinanceInfo>> Save(CustomerFinanceInfo info)
    {
        var saved = await _customerFinanceService.SaveAsync(info);
        return Ok(saved);
    }
}
