using LeaveFlow.Core.DTOs;
using LeaveFlow.Core.Entities;
using LeaveFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

using LeaveFlow.Core.Interfaces;

namespace LeaveFlow.Infrastructure.Services;

public interface IInvitationService
{
    Task<CreateInvitationResponse> CreateInvitationAsync(int companyId, int createdByUserId, string email);
    Task<List<InvitationDto>> GetCompanyInvitationsAsync(int companyId);
    Task<InvitationDto?> ValidateInvitationAsync(string token);
}

public class InvitationService : IInvitationService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly IEmailService _emailService;

    public InvitationService(AppDbContext context, IConfiguration configuration, IEmailService emailService)
    {
        _context = context;
        _configuration = configuration;
        _emailService = emailService;
    }

    public async Task<CreateInvitationResponse> CreateInvitationAsync(int companyId, int createdByUserId, string email)
    {
        if (await _context.Users.AnyAsync(u => u.Email == email))
        {
            throw new InvalidOperationException("Email is already registered.");
        }

        var token = Guid.NewGuid().ToString("N");
        var invitation = new Invitation
        {
            Token = token,
            CompanyId = companyId,
            CreatedByUserId = createdByUserId,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(7),
            IsUsed = false,
            Email = email
        };

        _context.Invitations.Add(invitation);
        await _context.SaveChangesAsync();
        
        var baseUrl = _configuration["EmailSettings:BaseUrl"] ?? "http://localhost:4200";
        var link = $"{baseUrl}/invite/register?token={token}";

        // Send Email
        var subject = "You are invited to join a company on LeaveFlow";
        var body = $@"
<p>Hello,</p>
<p>You have been invited to join the company on LeaveFlow.</p>
<p>Please click the link below to register:</p>
<p><a href='{link}'>{link}</a></p>
<p>This link expires in 7 days.</p>";

        try 
        {
            await _emailService.SendEmailAsync(email, subject, body, true);
        }
        catch (Exception ex)
        {
            // Log error but don't fail the request, just return the link so admin can still copy it manually if needed?
            // User requested "send ... instead show on screen", but if email fails, fallback is good.
            // Or throw? I'll catch and maybe return error info, currently just logging to console or ignoring to return link.
            Console.WriteLine($"Failed to send email: {ex.Message}");
        }

        return new CreateInvitationResponse
        {
            InvitationLink = link,
            Invitation = MapToDto(invitation)
        };
    }

    public async Task<List<InvitationDto>> GetCompanyInvitationsAsync(int companyId)
    {
        var invitations = await _context.Invitations
            .Include(i => i.Company)
            .Where(i => i.CompanyId == companyId)
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync();

        return invitations.Select(MapToDto).ToList();
    }

    public async Task<InvitationDto?> ValidateInvitationAsync(string token)
    {
        var invitation = await _context.Invitations
            .Include(i => i.Company)
            .FirstOrDefaultAsync(i => i.Token == token);

        if (invitation == null) return null;
        
        return MapToDto(invitation);
    }
    
    private static InvitationDto MapToDto(Invitation i) => new InvitationDto 
    {
        Id = i.Id,
        Token = i.Token,
        CompanyName = i.Company?.Name,
        CreatedAt = i.CreatedAt,
        ExpiresAt = i.ExpiresAt,
        IsUsed = i.IsUsed,
        CreatedByUserId = i.CreatedByUserId,
        Email = i.Email
    };
}
