using SaasFlow.Core.DTOs;
using SaasFlow.Infrastructure.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace SaasFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [EnableRateLimiting("LoginPolicy")]
    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest("Email and Password are required");

        try
        {
            var result = await _authService.LoginAsync(request.Email, request.Password);

            if (result == null)
                return Unauthorized("Invalid email or password");

            SetTokenCookie(result.Token);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("register")]
    public async Task<ActionResult<RegisterCompanyResponse>> Register([FromBody] RegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.CompanyName))
            return BadRequest("Company Name is required");
            
        if (string.IsNullOrWhiteSpace(request.Email))
            return BadRequest("Email is required");
            
        if (string.IsNullOrWhiteSpace(request.Password))
            return BadRequest("Password is required");

        try
        {
            var result = await _authService.RegisterCompanyAsync(request);
            // If registration logs them in automatically (check result typically), set cookie.
            // Currently RegisterCompany returns RegisterCompanyResponse (no token usually unless auto-login inferred). 
            // Looking at AuthService code: RegisterCompanyAsync returns RegisterCompanyResponse { RequiresEmailVerification ... }
            // So we don't set cookie here yet until they login or unless we change flow.
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("register-invite")]
    public async Task<ActionResult<LoginResponse>> RegisterInvite([FromBody] InviteRegisterRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Token))
            return BadRequest("Token is required");

        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest("Email and Password are required");

        try
        {
            var result = await _authService.RegisterViaInvitationAsync(request);
            SetTokenCookie(result.Token);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpGet("verify-email")]
    [AllowAnonymous]
    public async Task<ActionResult> VerifyEmail([FromQuery] string token)
    {
        if (string.IsNullOrWhiteSpace(token))
            return BadRequest("Token is required");

        var result = await _authService.VerifyEmailAsync(token);

        if (!result)
            return BadRequest("Invalid or expired verification token");

        return Ok(new { message = "Email verified successfully! You can now log in." });
    }

    [HttpPost("resend-verification")]
    [AllowAnonymous]
    public async Task<ActionResult> ResendVerification([FromBody] ResendVerificationRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email))
            return BadRequest("Email is required");

        var result = await _authService.ResendVerificationEmailAsync(request.Email);

        if (!result)
            return BadRequest("Email not found or already verified");

        return Ok(new { message = "Verification email sent successfully." });
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        Response.Cookies.Delete("access_token");
        return Ok(new { message = "Logged out" });
    }

    [HttpGet("me")]
    public async Task<ActionResult<MeResponse>> Me()
    {
        var email = User.FindFirst(System.Security.Claims.ClaimTypes.Email)?.Value;
        if (email == null) return Unauthorized();

        var result = await _authService.GetMeAsync(email);
        if (result == null) return Unauthorized();

        return Ok(new MeResponse
        {
            User = new MeUserDto
            {
                Id = result.User.Id,
                Username = result.User.Username,
                Email = result.User.Email,
                FullName = result.User.FullName,
                Role = result.User.Role,
                JobTitle = result.User.JobTitle,
                EmployeeId = result.User.EmployeeId
            },
            Company = new MeCompanyDto
            {
                Name = result.Company.Name
            }
        });
    }

    [Authorize]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.CurrentPassword) || string.IsNullOrWhiteSpace(request.NewPassword))
            return BadRequest("Current and new password are required.");

        var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            return Unauthorized();

        try
        {
            await _authService.ChangePasswordAsync(userId, request.CurrentPassword, request.NewPassword);
            return Ok(new { message = "Password changed successfully" });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ex.Message);
        }
    }

    private void SetTokenCookie(string token)
    {
        var cookieOptions = new CookieOptions
        {
            HttpOnly = true,
            Secure = false, // Set to false for localhost dev
            SameSite = SameSiteMode.Lax, // Lax is generally safer for redirects/navigation in dev chains
            Path = "/",
            Expires = DateTime.UtcNow.AddHours(8)
        };
        Response.Cookies.Append("access_token", token, cookieOptions);
    }
}

public class ResendVerificationRequest
{
    public string Email { get; set; } = string.Empty;
}
