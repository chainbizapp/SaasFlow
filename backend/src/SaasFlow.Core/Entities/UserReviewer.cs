using System.ComponentModel.DataAnnotations;

namespace SaasFlow.Core.Entities;

public class UserReviewer
{
    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public int ReviewerId { get; set; }
    public User Reviewer { get; set; } = null!;
}
