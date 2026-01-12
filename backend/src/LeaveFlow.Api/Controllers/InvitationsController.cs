using System.Security.Claims;
using LeaveFlow.Core.DTOs;
using LeaveFlow.Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LeaveFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InvitationsController : CompanyScopedController
{
    private readonly IInvitationService _invitationService;

    public InvitationsController(IInvitationService invitationService)
    {
        _invitationService = invitationService;
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<CreateInvitationResponse>> CreateInvitation([FromBody] CreateInvitationRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email))
            return BadRequest("Email is required");

        try
        {
            var result = await _invitationService.CreateInvitationAsync(CurrentCompanyId, CurrentUserId, request.Email);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<ActionResult<List<InvitationDto>>> GetInvitations()
    {
        var result = await _invitationService.GetCompanyInvitationsAsync(CurrentCompanyId);
        return Ok(result);
    }
    
    [HttpGet("{token}/validate")]
    public async Task<ActionResult<InvitationDto>> ValidateInvitation(string token)
    {
        var result = await _invitationService.ValidateInvitationAsync(token);
        if (result == null) return NotFound("Invitation not found");
        
        return Ok(result);
    }
}
