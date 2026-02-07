using System.Security.Claims;
using System.Text;
using SaasFlow.Core.DTOs;
using SaasFlow.Core.Entities;
using SaasFlow.Core.Interfaces;
using SaasFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace SaasFlow.Infrastructure.Auth;

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(string email, string password);
    Task<RegisterCompanyResponse> RegisterCompanyAsync(RegisterRequest request);
    Task<LoginResponse> RegisterViaInvitationAsync(InviteRegisterRequest request);
    Task<bool> VerifyEmailAsync(string token);
    Task<bool> ResendVerificationEmailAsync(string email);
    Task<LoginResponse?> GetMeAsync(string email);
    Task<bool> ChangePasswordAsync(int userId, string currentPassword, string newPassword);
    Task<IEnumerable<CompanyDto>> GetAvailableCompaniesAsync(string email);
    Task<LoginResponse> SwitchCompanyAsync(string email, int targetCompanyId);
}

public class RegisterCompanyResponse
{
    public bool RequiresEmailVerification { get; set; }
    public string? Message { get; set; }
    public string Email { get; set; } = string.Empty;
}

public class AuthService : IAuthService
{
    private readonly AppDbContext _context;
    private readonly PasswordHasher _passwordHasher;
    private readonly JwtService _jwtService;
    private readonly IEmailService _emailService;
    private readonly IConfiguration _configuration;

    public AuthService(
        AppDbContext context, 
        PasswordHasher passwordHasher, 
        JwtService jwtService,
        IEmailService emailService,
        IConfiguration configuration)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _jwtService = jwtService;
        _emailService = emailService;
        _configuration = configuration;
    }

    public async Task<LoginResponse?> LoginAsync(string email, string password)
    {
        var user = await _context.Users
            .Include(u => u.Company)
            .Include(u => u.Approver)
            .FirstOrDefaultAsync(u => u.Email == email);

        if (user == null || !_passwordHasher.VerifyPassword(password, user.PasswordHash))
            return null;

        // Check if email is verified
        if (!user.IsEmailVerified)
        {
            throw new InvalidOperationException("Please verify your email before logging in. Check your inbox for the activation link.");
        }

        var company = user.Company;
        if (company == null)
        {
            return null; 
        }

        return CreateLoginResponse(user, company);
    }

    public async Task<LoginResponse> RegisterViaInvitationAsync(InviteRegisterRequest request)
    {
        var invitation = await _context.Invitations
            .Include(i => i.Company)
            .FirstOrDefaultAsync(i => i.Token == request.Token && !i.IsUsed);

        if (invitation == null)
            throw new InvalidOperationException("Invalid or expired invitation token");

        if (invitation.ExpiresAt < DateTime.UtcNow)
            throw new InvalidOperationException("Invitation has expired");

        var company = invitation.Company!;

        // Fetch existing leave types for the company
        var leaveTypes = await _context.LeaveTypes
            .Where(lt => lt.CompanyId == company.Id && lt.IsActive)
            .ToListAsync();

        // 1. Find default approver (Company Admin)
        var adminUser = await _context.Users
            .Where(u => u.CompanyId == company.Id && u.Role == "Admin")
            .FirstOrDefaultAsync();

        var user = new User
        {
            Email = invitation.Email,
            Username = Guid.NewGuid().ToString("N").Substring(0, 12),
            FullName = request.FullName,
            JobTitle = request.JobTitle,
            Role = "Employee",
            PasswordHash = _passwordHasher.HashPassword(request.Password),
            CompanyId = company.Id,
            CreatedAt = DateTime.UtcNow,
            ApproverId = adminUser?.Id, // Default to Company Admin
            IsEmailVerified = true, // Invited users are pre-verified
            LeaveBalances = leaveTypes.Select(lt => new LeaveBalance
            {
                LeaveTypeId = lt.Id,
                TotalDays = lt.DefaultDays,
                UsedDays = 0
            }).ToList()
        };

        _context.Users.Add(user);
        invitation.IsUsed = true;
        invitation.UsedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return CreateLoginResponse(user, company);
    }

    public async Task<RegisterCompanyResponse> RegisterCompanyAsync(RegisterRequest request)
    {
        if (await _context.Users.AnyAsync(u => u.Email == request.Email))
            throw new InvalidOperationException("Email already in use");

        if (await _context.Companies.AnyAsync(c => c.Name == request.CompanyName))
            throw new InvalidOperationException("Company name already exists");

        var company = new Company 
        { 
            Name = request.CompanyName,
            IsActive = true
        };

        _context.Companies.Add(company);
        await _context.SaveChangesAsync();

        // Create default leave types for the company
        var defaultLeaveTypes = new List<LeaveTypeDefinition>
        {
            new() { Name = "Vacation", DefaultDays = 10, CompanyId = company.Id, IsActive = true },
            new() { Name = "Sick", DefaultDays = 30, CompanyId = company.Id, IsActive = true },
            new() { Name = "Personal", DefaultDays = 3, CompanyId = company.Id, IsActive = true },
            new() { Name = "Other", DefaultDays = 0, CompanyId = company.Id, IsActive = true }
        };
        _context.LeaveTypes.AddRange(defaultLeaveTypes);
        await _context.SaveChangesAsync();

        // Generate verification token
        var verificationToken = Guid.NewGuid().ToString("N");

        var user = new User
        {
            Email = request.Email,
            Username = Guid.NewGuid().ToString("N").Substring(0, 12), 
            FullName = request.FullName,
            JobTitle = request.JobTitle,
            Role = "Admin",
            PasswordHash = _passwordHasher.HashPassword(request.Password),
            CompanyId = company.Id,
            CreatedAt = DateTime.UtcNow,
            IsEmailVerified = false,
            EmailVerificationToken = verificationToken,
            EmailVerificationTokenExpiry = DateTime.UtcNow.AddHours(24),
            LeaveBalances = defaultLeaveTypes.Select(lt => new LeaveBalance
            {
                LeaveTypeId = lt.Id,
                TotalDays = lt.DefaultDays,
                UsedDays = 0
            }).ToList()
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // Admin is their own approver
        user.ApproverId = user.Id;
        await _context.SaveChangesAsync();

        // Send verification email
        await SendVerificationEmailAsync(user, verificationToken);

        return new RegisterCompanyResponse
        {
            RequiresEmailVerification = true,
            Message = "Account created! Please check your email to activate your account.",
            Email = request.Email
        };
    }

    public async Task<bool> VerifyEmailAsync(string token)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.EmailVerificationToken == token);

        if (user == null)
            return false;

        if (user.EmailVerificationTokenExpiry < DateTime.UtcNow)
            return false;

        user.IsEmailVerified = true;
        user.EmailVerificationToken = null;
        user.EmailVerificationTokenExpiry = null;

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ResendVerificationEmailAsync(string email)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email && !u.IsEmailVerified);

        if (user == null)
            return false;

        var verificationToken = Guid.NewGuid().ToString("N");
        user.EmailVerificationToken = verificationToken;
        user.EmailVerificationTokenExpiry = DateTime.UtcNow.AddHours(24);

        await _context.SaveChangesAsync();
        await SendVerificationEmailAsync(user, verificationToken);

        return true;
    }

    private async Task SendVerificationEmailAsync(User user, string token)
    {
        var domain = _configuration["EmailSettings:BaseUrl"] ?? "localhost:4200";
        var verificationUrl = $"{domain}/verify-email?token={token}";

        var emailBody = $@"
            <h2>Welcome to SaasFlow!</h2>
            <p>Hi {user.FullName},</p>
            <p>Thank you for creating your company account. Please click the link below to verify your email and activate your account:</p>
            <p><a href=""{verificationUrl}"" style=""display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 6px;"">Activate My Account</a></p>
            <p>Or copy and paste this link in your browser:</p>
            <p>{verificationUrl}</p>
            <p>This link will expire in 24 hours.</p>
            <p>If you didn't create this account, please ignore this email.</p>
            <p>Best regards,<br/>The SaasFlow Team</p>
        ";

        await _emailService.SendEmailAsync(user.Email, "Activate Your SaasFlow Account", emailBody);
    }

    public async Task<LoginResponse?> GetMeAsync(string email)
    {
        var user = await _context.Users
            .Include(u => u.Company)
            .Include(u => u.Approver)
            .FirstOrDefaultAsync(u => u.Email == email);

        if (user == null || user.Company == null) return null;

        return CreateLoginResponse(user, user.Company);
    }

    private LoginResponse CreateLoginResponse(User user, Company company)
    {
        var token = _jwtService.GenerateToken(user);
        
        // Look up the employee linked to this user
        var employee = _context.Employees
            .Where(e => e.UserId == user.Id)
            .Select(e => new { e.Id })
            .FirstOrDefault();
        
        return new LoginResponse
        {
            Token = token,
            User = new UserDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                FullName = user.FullName,
                JobTitle = user.JobTitle,
                Role = user.Role,
                ApproverId = user.ApproverId,
                ApproverName = user.Approver?.FullName,
                EmployeeId = employee?.Id
            },
            Company = new CompanyDto
            {
                Id = company.Id,
                Name = company.Name
            }
        };
    }
        public async Task<bool> ChangePasswordAsync(int userId, string currentPassword, string newPassword)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return false;

        if (!_passwordHasher.VerifyPassword(currentPassword, user.PasswordHash))
            throw new InvalidOperationException("Current password is incorrect");

        user.PasswordHash = _passwordHasher.HashPassword(newPassword);
        await _context.SaveChangesAsync();

        return true;
    }

    public async Task<IEnumerable<CompanyDto>> GetAvailableCompaniesAsync(string email)
    {
        return await _context.Users
            .Where(u => u.Email == email)
            .Include(u => u.Company)
            .Select(u => new CompanyDto 
            {
                Id = u.Company.Id,
                Name = u.Company.Name
            })
            .ToListAsync();
    }

    public async Task<LoginResponse> SwitchCompanyAsync(string email, int targetCompanyId)
    {
        var user = await _context.Users
            .Include(u => u.Company)
            .Include(u => u.Approver)
            .FirstOrDefaultAsync(u => u.Email == email && u.CompanyId == targetCompanyId);

        if (user == null)
            throw new InvalidOperationException("User does not have access to this company");

        return CreateLoginResponse(user, user.Company!);
    }
}
