using SaasFlow.Core.Entities;
using SaasFlow.Infrastructure.Auth;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace SaasFlow.Infrastructure.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context, IConfiguration configuration)
    {
        // 1. Ensure Default Company
        var defaultCompany = await context.Companies
            .Include(c => c.LeaveTypes)
            .FirstOrDefaultAsync(c => c.Name == "Default Company");
            
        if (defaultCompany == null)
        {
            defaultCompany = new Company 
            { 
                Name = "Default Company",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };
            context.Companies.Add(defaultCompany);
            await context.SaveChangesAsync(); 
        }

        // 1.1 Ensure Default Company has a logo (for PDF testing)
        if (string.IsNullOrEmpty(defaultCompany.LogoUrl))
        {
            // Pick an existing logo from the uploads folder if available
            var logosPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "logos");
            if (Directory.Exists(logosPath))
            {
                var logoFile = Directory.GetFiles(logosPath, "*.png").FirstOrDefault();
                if (logoFile != null)
                {
                    defaultCompany.LogoUrl = $"/uploads/logos/{Path.GetFileName(logoFile)}";
                    await context.SaveChangesAsync();
                }
            }
        }

        // 2. Ensure default leave types for company
        if (!defaultCompany.LeaveTypes.Any())
        {
            var defaultLeaveTypes = new List<LeaveTypeDefinition>
            {
                new() { Name = "Vacation", DefaultDays = 20, CompanyId = defaultCompany.Id, IsActive = true },
                new() { Name = "Sick", DefaultDays = 10, CompanyId = defaultCompany.Id, IsActive = true },
                new() { Name = "Personal", DefaultDays = 3, CompanyId = defaultCompany.Id, IsActive = true }
            };
            context.LeaveTypes.AddRange(defaultLeaveTypes);
            await context.SaveChangesAsync();
            defaultCompany.LeaveTypes = defaultLeaveTypes;
        }

        // Get leave type IDs for use
        var vacationTypeId = defaultCompany.LeaveTypes.First(lt => lt.Name == "Vacation").Id;
        var sickTypeId = defaultCompany.LeaveTypes.First(lt => lt.Name == "Sick").Id;
        var personalTypeId = defaultCompany.LeaveTypes.First(lt => lt.Name == "Personal").Id;

        var hasher = new PasswordHasher(configuration);
        string defaultHash = hasher.HashPassword("password");

        // 3. Migrate existing users who lack Company or Email
        var usersToUpdate = await context.Users
            .Where(u => u.CompanyId == 0 || u.Email == "" || u.PasswordHash == "")
            .ToListAsync();
            
        if (usersToUpdate.Any())
        {
            foreach (var user in usersToUpdate)
            {
                if (user.CompanyId == 0) user.Company = defaultCompany;
                if (string.IsNullOrEmpty(user.Email)) user.Email = $"{user.Username}@saasflow.com";
                if (string.IsNullOrEmpty(user.PasswordHash)) user.PasswordHash = defaultHash;
                if (user.Role == "Employee" && user.Username == "jdoe") user.Role = "Admin"; 
            }
            await context.SaveChangesAsync();
        }

        // 4. Create demo user if none
        if (!context.Users.Any())
        {
            var user = new User
            {
                Username = "jdoe",
                Email = "jdoe@example.com",
                PasswordHash = defaultHash,
                FullName = "John Doe",
                JobTitle = "Software Engineer",
                Role = "Admin",
                Company = defaultCompany,
                CreatedAt = DateTime.UtcNow
            };

            context.Users.Add(user);
            await context.SaveChangesAsync();

            // Create leave balances
            var balances = new List<LeaveBalance>
            {
                new LeaveBalance { UserId = user.Id, LeaveTypeId = sickTypeId, TotalDays = 12, UsedDays = 4 },
                new LeaveBalance { UserId = user.Id, LeaveTypeId = vacationTypeId, TotalDays = 20, UsedDays = 8 },
                new LeaveBalance { UserId = user.Id, LeaveTypeId = personalTypeId, TotalDays = 5, UsedDays = 2 }
            };
            context.LeaveBalances.AddRange(balances);

            // Create leave requests
            var requests = new List<LeaveRequest>
            {
                new LeaveRequest
                {
                    UserId = user.Id,
                    StartDate = DateTime.UtcNow.AddDays(-10),
                    EndDate = DateTime.UtcNow.AddDays(-8),
                    LeaveTypeId = sickTypeId,
                    Reason = "Medical appointment",
                    Status = "Approved",
                    IsHalfDay = false,
                    CreatedAt = DateTime.UtcNow.AddDays(-12)
                },
                new LeaveRequest
                {
                    UserId = user.Id,
                    StartDate = DateTime.UtcNow.AddDays(5),
                    EndDate = DateTime.UtcNow.AddDays(5),
                    LeaveTypeId = personalTypeId,
                    Reason = "Personal matters",
                    Status = "Pending",
                    IsHalfDay = true,
                    HalfDaySession = "AM",
                    CreatedAt = DateTime.UtcNow.AddDays(-2)
                }
            };
            context.LeaveRequests.AddRange(requests);
            
            await context.SaveChangesAsync();
        }

        // 5. Ensure default work schedules for all companies
        var companiesWithoutSchedules = await context.Companies
            .Where(c => !context.WorkSchedules.Any(ws => ws.CompanyId == c.Id))
            .ToListAsync();

        foreach (var company in companiesWithoutSchedules)
        {
            var defaultSchedule = new WorkSchedule
            {
                CompanyId = company.Id,
                Name = "Standard 9-6",
                StartTime = new TimeOnly(9, 0),
                EndTime = new TimeOnly(18, 0),
                BreakDurationMinutes = 60,
                GracePeriodMinutes = 15,
                WorkingDays = "Mon,Tue,Wed,Thu,Fri",
                IsNightShift = false,
                IsDefault = true,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };
            context.WorkSchedules.Add(defaultSchedule);
        }

        if (companiesWithoutSchedules.Any())
        {
            await context.SaveChangesAsync();
        }

        // 6. Seed Chart of Accounts (Finance)
        // We use a simple logger factory or null logger since we are in a static seeder context
        using var loggerFactory = LoggerFactory.Create(builder => builder.AddConsole());
        var logger = loggerFactory.CreateLogger<Seeders.ChartOfAccountsSeeder>();
        var coaSeeder = new Seeders.ChartOfAccountsSeeder(context, logger);
        
        var allCompanies = await context.Companies.ToListAsync();
        foreach (var company in allCompanies)
        {
            await coaSeeder.SeedAsync(company.Id);
        }

        // 7. Seed Task Tracking Boards
        var companiesWithoutBoards = await context.Companies
            .Include(c => c.TaskBoards)
            .Where(c => !c.TaskBoards.Any())
            .ToListAsync();

        if (companiesWithoutBoards.Any())
        {
            foreach (var company in companiesWithoutBoards)
            {
                var board = new SaasFlow.Core.Entities.TaskTracking.TaskBoard
                {
                    CompanyId = company.Id,
                    Name = "Main Board"
                };
                context.TaskBoards.Add(board);
            }
            await context.SaveChangesAsync();

            // Add Columns to these new boards
            // We need to fetch them back or rely on navigation fixup? EF Core tracks them.
            // But relying on track can be tricky with loops. Easier to use the reference we just added if EF fixed it up.
            // Actually, we can just add columns to the 'board' object's Columns collection before adding to context?
            // No, easiest is to just iterate the tracked entities or re-fetch.
            
           foreach (var company in companiesWithoutBoards)
           {
                // We know we just added one.
                var board = await context.TaskBoards.FirstOrDefaultAsync(b => b.CompanyId == company.Id);
                if (board != null) 
                {
                     var columns = new List<SaasFlow.Core.Entities.TaskTracking.TaskColumn>
                     {
                         new() { BoardId = board.Id, Name = "Backlog", OrderIndex = 0, SystemType = SaasFlow.Core.Enums.TaskColumnType.Backlog, WipLimit = 0 },
                         new() { BoardId = board.Id, Name = "Ready", OrderIndex = 1, SystemType = SaasFlow.Core.Enums.TaskColumnType.Ready, WipLimit = 0 },
                         new() { BoardId = board.Id, Name = "In Progress", OrderIndex = 2, SystemType = SaasFlow.Core.Enums.TaskColumnType.InProgress, WipLimit = 3 },
                         new() { BoardId = board.Id, Name = "Blocked", OrderIndex = 3, SystemType = SaasFlow.Core.Enums.TaskColumnType.Blocked, WipLimit = 0 },
                         new() { BoardId = board.Id, Name = "Review", OrderIndex = 4, SystemType = SaasFlow.Core.Enums.TaskColumnType.Review, WipLimit = 0 },
                         new() { BoardId = board.Id, Name = "Done", OrderIndex = 5, SystemType = SaasFlow.Core.Enums.TaskColumnType.Done, WipLimit = 0 }
                     };
                     context.TaskColumns.AddRange(columns);
                }
           }
           await context.SaveChangesAsync();
        }
    }
}
