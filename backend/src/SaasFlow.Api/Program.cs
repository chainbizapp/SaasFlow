using SaasFlow.Infrastructure.Auth;
using SaasFlow.Infrastructure.Reporting;
using SaasFlow.Infrastructure.Services;
using SaasFlow.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using SaasFlow.Core.Interfaces;
using SaasFlow.Core.Settings;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;


using Serilog;

Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    Log.Information("Starting web application");

    AppContext.SetSwitch("Npgsql.EnableLegacyTimestampBehavior", true);
    var builder = WebApplication.CreateBuilder(args);
    builder.Host.UseSerilog((context, services, configuration) => configuration
        .ReadFrom.Configuration(context.Configuration)
        .ReadFrom.Services(services)
        .Enrich.FromLogContext()
        .Enrich.WithProperty("Application", "SaasFlow.Api"));

    // Add services to the container.
    builder.Services.AddControllers()
        .AddJsonOptions(options =>
        {
            options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
            options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
            options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
        });
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen();

    // Rate Limiting
    builder.Services.AddRateLimiter(options =>
    {
        options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

        options.AddPolicy("LoginPolicy", context =>
            RateLimitPartition.GetFixedWindowLimiter(
                partitionKey: context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                factory: partition => new FixedWindowRateLimiterOptions
                {
                    AutoReplenishment = true,
                    PermitLimit = 5,
                    QueueLimit = 0,
                    Window = TimeSpan.FromMinutes(1)
                }));
    });

    // JWT Authentication
    builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
        .AddJwtBearer(options =>
        {
            options.UseSecurityTokenValidators = true;
            options.RequireHttpsMetadata = false;
            options.SaveToken = true;
            options.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidateAudience = true,
                ValidateLifetime = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer = builder.Configuration["Jwt:Issuer"],
                ValidAudience = builder.Configuration["Jwt:Audience"],
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
            };
            options.Events = new JwtBearerEvents
            {
                OnMessageReceived = context =>
                {
                    if (context.Request.Cookies.TryGetValue("access_token", out var token))
                    {
                        context.Token = token;
                    }
                    return Task.CompletedTask;
                }
            };
        });

    // Configure CORS to allow Angular frontend
    builder.Services.AddCors(options =>
    {
        options.AddDefaultPolicy(policy =>
        {
            policy.WithOrigins("http://localhost:4200", "https://leave.bizapp.co.th", "https://www.leave.bizapp.co.th")
                  .AllowAnyMethod()
                  .AllowAnyHeader()
                  .AllowCredentials()
                  .WithExposedHeaders("Content-Disposition");
        });
    });

    // Database Configuration
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    builder.Services.AddDbContext<AppDbContext>(options =>
        options.UseNpgsql(connectionString));

    // Register Services
    builder.Services.AddScoped<IAuthService, AuthService>();
    builder.Services.AddScoped<IInvitationService, InvitationService>();
    builder.Services.AddScoped<PasswordHasher>();
    builder.Services.AddScoped<JwtService>();
    builder.Services.Configure<EmailSettings>(builder.Configuration.GetSection("EmailSettings"));
    builder.Services.AddScoped<IEmailService, EmailService>();
    builder.Services.AddScoped<IReportService, ExcelReportService>();

    // Register HR Services
    builder.Services.AddScoped<IDepartmentService, DepartmentService>();
    builder.Services.AddScoped<IWorkScheduleService, WorkScheduleService>();
    builder.Services.AddScoped<IEmployeeService, EmployeeService>();
    builder.Services.AddScoped<IAttendanceService, AttendanceService>();
    builder.Services.AddScoped<IHRRequestService, HRRequestService>();
    builder.Services.AddScoped<IDocumentRequirementService, DocumentRequirementService>();
    builder.Services.AddScoped<ICVService, CVService>();
    builder.Services.AddScoped<IAuditService, AuditService>();
    builder.Services.AddScoped<ICustomFieldService, CustomFieldService>();
    builder.Services.AddScoped<IAssetService, AssetService>();
    builder.Services.AddScoped<IChecklistService, ChecklistService>();

    // Register Sales Services

    builder.Services.AddScoped<INumberToWordsService, SaasFlow.Infrastructure.Services.Sales.NumberToWordsService>();
    builder.Services.AddScoped<ICustomerService, SaasFlow.Infrastructure.Services.Sales.CustomerService>();
    builder.Services.AddScoped<IQuotationPdfService>(sp => 
        new SaasFlow.Infrastructure.Services.Sales.QuotationPdfService(
            sp.GetRequiredService<INumberToWordsService>(), 
            builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot")));
    builder.Services.AddScoped<IQuotationService, SaasFlow.Infrastructure.Services.Sales.QuotationService>();
    builder.Services.AddScoped<IProjectService, SaasFlow.Infrastructure.Services.Sales.ProjectService>();
    builder.Services.AddScoped<ISalesNotificationService, SaasFlow.Infrastructure.Services.Sales.SalesNotificationService>();
    builder.Services.AddHostedService<SaasFlow.Infrastructure.Services.Sales.NotificationSchedulerService>();
    builder.Services.AddScoped<ICatalogService, SaasFlow.Infrastructure.Services.Sales.CatalogService>();
    builder.Services.AddScoped<ISalesDashboardService, SaasFlow.Infrastructure.Services.Sales.SalesDashboardService>();

    // Register Finance Services
    builder.Services.AddHttpContextAccessor(); // Required for CurrentUserService
    builder.Services.AddScoped<ICurrentUserService, CurrentUserService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.ICurrentCompanyAccessor, SaasFlow.Infrastructure.Services.Finance.CurrentCompanyAccessor>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IDocumentSequenceService, SaasFlow.Infrastructure.Services.Finance.DocumentSequenceService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.ITaxCalculationService, SaasFlow.Infrastructure.Services.Finance.TaxCalculationService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IFinanceInvoiceService, SaasFlow.Infrastructure.Services.Finance.FinanceInvoiceService>();
    
    // Fix PDF Service Registrations to pass WebRootPath
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IFinanceInvoicePdfService>(sp => 
        new SaasFlow.Infrastructure.Services.Finance.FinanceInvoicePdfService(
            sp.GetRequiredService<INumberToWordsService>(), 
            builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot")));

    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IReceiptService, SaasFlow.Infrastructure.Services.Finance.ReceiptService>();
    
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IReceiptPdfService>(sp => 
        new SaasFlow.Infrastructure.Services.Finance.ReceiptPdfService(
            sp.GetRequiredService<INumberToWordsService>(), 
            builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot")));

    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.ICustomerFinanceInfoService, SaasFlow.Infrastructure.Services.Finance.CustomerFinanceInfoService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IFinanceReportService, SaasFlow.Infrastructure.Services.Finance.FinanceReportService>();
    
    // Register Accounts Payable Services
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IVendorService, SaasFlow.Infrastructure.Services.Finance.VendorService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IBillService, SaasFlow.Infrastructure.Services.Finance.BillService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IPaymentVoucherService, SaasFlow.Infrastructure.Services.Finance.PaymentVoucherService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IPaymentVoucherPdfService>(sp => 
        new SaasFlow.Infrastructure.Services.Finance.PaymentVoucherPdfService(
            sp.GetRequiredService<INumberToWordsService>(), 
            builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot")));

    // Register GL Services
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IAccountService, SaasFlow.Infrastructure.Services.Finance.AccountService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IJournalEntryService, SaasFlow.Infrastructure.Services.Finance.JournalEntryService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IAccountingPeriodService, SaasFlow.Infrastructure.Services.Finance.AccountingPeriodService>();

    // Register Report Export Services
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IReportExportService, SaasFlow.Infrastructure.Services.Finance.ReportExportService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IReportPdfService, SaasFlow.Infrastructure.Services.Finance.ReportPdfService>();

    // Register Approval Services
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.Finance.IApprovalService, SaasFlow.Infrastructure.Services.Finance.ApprovalService>();

    // Register Task Tracking Services
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.TaskTracking.ITaskService, SaasFlow.Infrastructure.Services.TaskTracking.TaskService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.TaskTracking.ITaskEvidenceService, SaasFlow.Infrastructure.Services.TaskTracking.TaskEvidenceService>();
    builder.Services.AddScoped<SaasFlow.Core.Interfaces.TaskTracking.IAiReportingService, SaasFlow.Infrastructure.Services.TaskTracking.AiReportingService>();

    // Register Project Management Services
    builder.Services.AddScoped<IProjectManagementService, ProjectManagementService>();

    // Authorization Policies
    builder.Services.AddAuthorization(options =>
    {
        // HRAdmin policy: allows Admin, CompanyAdmin, or HRAdmin roles
        options.AddPolicy("HRAdmin", policy =>
            policy.RequireRole("Admin", "CompanyAdmin", "HRAdmin"));
        
        // Manager policy: allows Admin, HRAdmin, or Manager roles
        options.AddPolicy("Manager", policy =>
            policy.RequireRole("Admin", "CompanyAdmin", "HRAdmin", "Manager"));

        // Sales policy: allows Admin, CompanyAdmin, Sales roles
        options.AddPolicy("Sales", policy =>
            policy.RequireRole("Admin", "CompanyAdmin", "Sales", "SalesManager"));

        // Finance policy: allows Admin, CompanyAdmin, Finance roles
        options.AddPolicy("Finance", policy =>
            policy.RequireRole("Admin", "CompanyAdmin", "Finance", "FinanceManager"));
    });

    var app = builder.Build();

    app.UseSerilogRequestLogging();

    // Seed database
    using (var scope = app.Services.CreateScope())
    {
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        try
        {
            await context.Database.MigrateAsync();
            await DbSeeder.SeedAsync(context, config);
        }
        catch (Exception ex)
        {
            Log.Error(ex, "An error occurred while migrating or seeding the database.");
            // Also keep using the standard logger if needed, but Log.Error covers it.
        }
    }

    // Configure the HTTP request pipeline.
    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI();
    }

    app.UseHttpsRedirection();
    // Ensure uploads directory exists
    var uploadsPath = Path.Combine(app.Environment.WebRootPath ?? Path.Combine(app.Environment.ContentRootPath, "wwwroot"), "uploads", "logos");
    Directory.CreateDirectory(uploadsPath);

    app.UseStaticFiles(new StaticFileOptions
    {
        ContentTypeProvider = new Microsoft.AspNetCore.StaticFiles.FileExtensionContentTypeProvider
        {
            Mappings = { [".webp"] = "image/webp" }
        }
    });

    // Secure Headers
    app.Use(async (context, next) =>
    {
        context.Response.Headers.Append("X-Content-Type-Options", "nosniff");
        context.Response.Headers.Append("X-Frame-Options", "DENY");
        context.Response.Headers.Append("X-XSS-Protection", "1; mode=block");
        context.Response.Headers.Append("Referrer-Policy", "strict-origin-when-cross-origin");
        context.Response.Headers.Append("Content-Security-Policy", "default-src 'self';");
        await next();
    });

    app.UseCors();
    app.UseRateLimiter();
    app.UseAuthentication();
    app.UseAuthorization();
    app.MapControllers();

    app.Run();
}
catch (Exception ex) when (ex is not HostAbortedException)
{
    Log.Fatal(ex, "Application terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}
