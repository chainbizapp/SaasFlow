using Microsoft.Extensions.Configuration;

namespace SaasFlow.Infrastructure.Auth;

public class PasswordHasher
{
    private readonly int _workFactor;

    public PasswordHasher(IConfiguration configuration)
    {
        _workFactor = configuration.GetValue<int>("BCrypt:WorkFactor", 12);
    }

    public string HashPassword(string password)
    {
        return BCrypt.Net.BCrypt.HashPassword(password, _workFactor);
    }

    public bool VerifyPassword(string password, string hashedPassword)
    {
        return BCrypt.Net.BCrypt.Verify(password, hashedPassword);
    }
}
