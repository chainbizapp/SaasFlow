using SaasFlow.Core.Entities;
using SaasFlow.Core.Entities.Sales;
using SaasFlow.Core.Entities.Finance;
using SaasFlow.Core.Entities.TaskTracking;
using Microsoft.EntityFrameworkCore;

namespace SaasFlow.Infrastructure.Data;

using SaasFlow.Core.Interfaces.Finance;

public class AppDbContext : DbContext
{
    private readonly ICurrentCompanyAccessor? _companyAccessor;
    private int CurrentCompanyId => _companyAccessor?.CompanyId ?? 0;

    public AppDbContext(DbContextOptions<AppDbContext> options, ICurrentCompanyAccessor? companyAccessor = null) : base(options)
    {
        _companyAccessor = companyAccessor;
    }

    public DbSet<Company> Companies { get; set; } = null!;
    public DbSet<Invitation> Invitations { get; set; } = null!;
    public DbSet<User> Users { get; set; } = null!;
    public DbSet<UserReviewer> UserReviewers { get; set; } = null!;
    public DbSet<LeaveBalance> LeaveBalances { get; set; } = null!;
    public DbSet<LeaveRequest> LeaveRequests { get; set; } = null!;
    public DbSet<LeaveTypeDefinition> LeaveTypes { get; set; } = null!;
    
    public DbSet<DocumentRequirement> DocumentRequirements { get; set; } = null!;

    // HR Entities
    public DbSet<Department> Departments { get; set; } = null!;
    public DbSet<Employee> Employees { get; set; } = null!;
    public DbSet<EmergencyContact> EmergencyContacts { get; set; } = null!;
    public DbSet<EmployeeDocument> EmployeeDocuments { get; set; } = null!;
    public DbSet<EmploymentHistory> EmploymentHistories { get; set; } = null!;
    public DbSet<WorkSchedule> WorkSchedules { get; set; } = null!;
    public DbSet<Attendance> Attendances { get; set; } = null!;
    public DbSet<OvertimeRequest> OvertimeRequests { get; set; } = null!;
    public DbSet<WFHRequest> WFHRequests { get; set; } = null!;
    public DbSet<AuditLog> AuditLogs { get; set; } = null!;
    public DbSet<CustomFieldDefinition> CustomFieldDefinitions { get; set; } = null!;
    public DbSet<EmployeeCustomValue> EmployeeCustomValues { get; set; } = null!;
    public DbSet<AssetAssignment> AssetAssignments { get; set; } = null!;
    public DbSet<OnboardingChecklist> OnboardingChecklists { get; set; } = null!;
    public DbSet<ChecklistItem> ChecklistItems { get; set; } = null!;

    // Sales Entities

    public DbSet<Customer> Customers { get; set; } = null!;
    public DbSet<FollowUpReminder> FollowUpReminders { get; set; } = null!;
    public DbSet<Quotation> Quotations { get; set; } = null!;
    public DbSet<QuotationLineItem> QuotationLineItems { get; set; } = null!;
    public DbSet<PaymentMilestone> PaymentMilestones { get; set; } = null!;
    public DbSet<Project> Projects { get; set; } = null!;
    public DbSet<SalesNotification> SalesNotifications { get; set; } = null!;
    public DbSet<CatalogItem> CatalogItems { get; set; } = null!;
    public DbSet<CatalogAttachment> CatalogAttachments { get; set; } = null!;

    // Finance Entities
    public DbSet<Account> Accounts { get; set; } = null!;
    public DbSet<DocumentFormatConfig> DocumentFormatConfigs { get; set; } = null!;
    public DbSet<DocumentSequence> DocumentSequences { get; set; } = null!;
    public DbSet<ApprovalLog> ApprovalLogs { get; set; } = null!;
    public DbSet<AccountingPeriod> AccountingPeriods { get; set; } = null!;
    
    // Invoicing
    public DbSet<FinanceInvoice> FinanceInvoices { get; set; } = null!;
    public DbSet<FinanceInvoiceLineItem> FinanceInvoiceLineItems { get; set; } = null!;
    public DbSet<Receipt> Receipts { get; set; } = null!;
    public DbSet<ReceiptAllocation> ReceiptAllocations { get; set; } = null!;
    public DbSet<CustomerFinanceInfo> CustomerFinanceInfos { get; set; } = null!;

    // AP Entities
    public DbSet<Vendor> Vendors { get; set; } = null!;
    public DbSet<Bill> Bills { get; set; } = null!;
    public DbSet<BillLineItem> BillLineItems { get; set; } = null!;
    public DbSet<PaymentVoucher> PaymentVouchers { get; set; } = null!;
    public DbSet<PaymentVoucherAllocation> PaymentVoucherAllocations { get; set; } = null!;

    // GL Entities
    public DbSet<JournalEntry> JournalEntries { get; set; } = null!;
    public DbSet<JournalEntryLine> JournalEntryLines { get; set; } = null!;

    // Task Tracking Entities
    public DbSet<TaskBoard> TaskBoards { get; set; } = null!;
    public DbSet<TaskColumn> TaskColumns { get; set; } = null!;
    public DbSet<TaskItem> TaskItems { get; set; } = null!;
    public DbSet<TaskTag> TaskTags { get; set; } = null!;
    public DbSet<TaskEvidence> TaskEvidences { get; set; } = null!;
    public DbSet<TaskActivityLog> TaskActivityLogs { get; set; } = null!;
    public DbSet<TaskDailyUpdate> TaskDailyUpdates { get; set; } = null!;
    public DbSet<TaskNote> TaskNotes { get; set; } = null!;

    // CV Entities
    public DbSet<EmployeeCV> EmployeeCVs { get; set; } = null!;
    public DbSet<CVExperience> CVExperiences { get; set; } = null!;
    public DbSet<CVSkill> CVSkills { get; set; } = null!;
    public DbSet<CVEducation> CVEducations { get; set; } = null!;
    public DbSet<CVLanguage> CVLanguages { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // ========== Task Tracking Configurations ==========

        // TaskTag
        modelBuilder.Entity<TaskTag>()
            .HasIndex(t => new { t.CompanyId, t.Name })
            .IsUnique();

        // TaskBoard
        modelBuilder.Entity<TaskBoard>()
            .HasIndex(b => b.CompanyId);

        modelBuilder.Entity<TaskBoard>()
            .HasMany(b => b.Columns)
            .WithOne(c => c.Board)
            .HasForeignKey(c => c.BoardId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<TaskBoard>()
            .HasMany(b => b.Tasks)
            .WithOne(t => t.Board)
            .HasForeignKey(t => t.BoardId)
            .OnDelete(DeleteBehavior.Cascade);

        // TaskColumn
        modelBuilder.Entity<TaskColumn>()
            .HasIndex(c => new { c.BoardId, c.OrderIndex });

        modelBuilder.Entity<TaskColumn>()
            .HasMany(c => c.Tasks)
            .WithOne(t => t.Column)
            .HasForeignKey(t => t.ColumnId)
            .OnDelete(DeleteBehavior.Restrict);

        // TaskItem
        modelBuilder.Entity<TaskItem>()
            .HasIndex(t => t.BoardId);
        
        modelBuilder.Entity<TaskItem>()
            .HasIndex(t => t.ColumnId);

        modelBuilder.Entity<TaskItem>()
            .HasIndex(t => t.OwnerId);

        modelBuilder.Entity<TaskItem>()
            .HasOne(t => t.Owner)
            .WithMany()
            .HasForeignKey(t => t.OwnerId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<TaskItem>()
            .HasMany(t => t.Evidence)
            .WithOne(e => e.Task)
            .HasForeignKey(e => e.TaskId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<TaskItem>()
            .HasMany(t => t.ActivityLogs)
            .WithOne(l => l.Task)
            .HasForeignKey(l => l.TaskId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<TaskItem>()
            .HasMany(t => t.Notes)
            .WithOne(n => n.Task)
            .HasForeignKey(n => n.TaskId)
            .OnDelete(DeleteBehavior.Cascade);

        // TaskEvidence
        modelBuilder.Entity<TaskEvidence>()
            .HasIndex(e => e.TaskId);
        
        // TaskActivityLog
        modelBuilder.Entity<TaskActivityLog>()
            .HasIndex(l => l.TaskId);

        // TaskNote
        modelBuilder.Entity<TaskNote>()
            .HasIndex(n => n.TaskId);

        modelBuilder.Entity<TaskNote>()
            .HasOne(n => n.CreatedBy)
            .WithMany()
            .HasForeignKey(n => n.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);

        // TaskDailyUpdate
        modelBuilder.Entity<TaskDailyUpdate>()
            .HasIndex(u => new { u.CompanyId, u.SubmissionDate });
        
        modelBuilder.Entity<TaskDailyUpdate>()
            .HasIndex(u => u.UserId);

        // ... existing config ...
        modelBuilder.Entity<Company>()
            .HasIndex(c => c.Name)
            .IsUnique();
            
        modelBuilder.Entity<Company>()
            .HasMany(c => c.Users)
            .WithOne(u => u.Company)
            .HasForeignKey(u => u.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Company>()
            .HasMany(c => c.Invitations)
            .WithOne(i => i.Company)
            .HasForeignKey(i => i.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Company>()
            .HasMany(c => c.LeaveTypes)
            .WithOne(lt => lt.Company)
            .HasForeignKey(lt => lt.CompanyId)
            .OnDelete(DeleteBehavior.Cascade);

        // User configuration
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Username) // Kept for compat, but might not need to be unique if email is primary? Spec says keep it.
            .IsUnique();
            
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();
            
        modelBuilder.Entity<User>()
            .HasIndex(u => u.CompanyId);

        // UserReviewer configuration
        modelBuilder.Entity<UserReviewer>()
            .HasKey(ur => new { ur.UserId, ur.ReviewerId });
        
        modelBuilder.Entity<UserReviewer>()
            .HasOne(ur => ur.User)
            .WithMany()
            .HasForeignKey(ur => ur.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<UserReviewer>()
            .HasOne(ur => ur.Reviewer)
            .WithMany()
            .HasForeignKey(ur => ur.ReviewerId)
            .OnDelete(DeleteBehavior.Restrict);

        // Invitation configuration
        modelBuilder.Entity<Invitation>()
            .HasIndex(i => i.Token)
            .IsUnique();
            
        modelBuilder.Entity<Invitation>()
            .HasIndex(i => i.CompanyId);
            
        modelBuilder.Entity<Invitation>()
            .HasOne(i => i.CreatedBy)
            .WithMany()
            .HasForeignKey(i => i.CreatedByUserId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Invitation>()
            .HasOne(i => i.UsedBy)
            .WithMany()
            .HasForeignKey(i => i.UsedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Relationships
        modelBuilder.Entity<LeaveBalance>()
            .HasOne(lb => lb.LeaveType)
            .WithMany()
            .HasForeignKey(lb => lb.LeaveTypeId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<LeaveRequest>()
            .HasOne(lr => lr.LeaveType)
            .WithMany()
            .HasForeignKey(lr => lr.LeaveTypeId)
            .OnDelete(DeleteBehavior.Restrict);
            
        // Existing Relationships
        modelBuilder.Entity<LeaveBalance>()
            .HasOne(lb => lb.User)
            .WithMany(u => u.LeaveBalances)
            .HasForeignKey(lb => lb.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<LeaveRequest>()
            .HasOne(lr => lr.User)
            .WithMany(u => u.LeaveRequests)
            .HasForeignKey(lr => lr.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // ========== HR Entity Configurations ==========

        // Department configuration
        modelBuilder.Entity<Department>()
            .HasIndex(d => new { d.CompanyId, d.Name })
            .IsUnique();
            
        modelBuilder.Entity<Department>()
            .HasIndex(d => new { d.CompanyId, d.Code })
            .IsUnique()
            .HasFilter("\"Code\" IS NOT NULL");
            
        modelBuilder.Entity<Department>()
            .HasIndex(d => d.Path);
            
        modelBuilder.Entity<Department>()
            .HasOne(d => d.Company)
            .WithMany(c => c.Departments)
            .HasForeignKey(d => d.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Department>()
            .HasOne(d => d.Parent)
            .WithMany(d => d.Children)
            .HasForeignKey(d => d.ParentId)
            .OnDelete(DeleteBehavior.Restrict);

        // Employee configuration
        modelBuilder.Entity<Employee>()
            .HasIndex(e => new { e.CompanyId, e.EmployeeCode })
            .IsUnique();
            
        modelBuilder.Entity<Employee>()
            .HasIndex(e => e.UserId)
            .IsUnique();
            
        modelBuilder.Entity<Employee>()
            .HasIndex(e => e.DepartmentId);
            
        modelBuilder.Entity<Employee>()
            .HasIndex(e => e.ManagerId);
            
        modelBuilder.Entity<Employee>()
            .HasIndex(e => e.Status);
            
        modelBuilder.Entity<Employee>()
            .HasOne(e => e.Company)
            .WithMany(c => c.Employees)
            .HasForeignKey(e => e.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Employee>()
            .HasOne(e => e.User)
            .WithOne(u => u.Employee)
            .HasForeignKey<Employee>(e => e.UserId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Employee>()
            .HasOne(e => e.Department)
            .WithMany(d => d.Employees)
            .HasForeignKey(e => e.DepartmentId)
            .OnDelete(DeleteBehavior.SetNull);
            
        modelBuilder.Entity<Employee>()
            .HasOne(e => e.Manager)
            .WithMany(e => e.DirectReports)
            .HasForeignKey(e => e.ManagerId)
            .OnDelete(DeleteBehavior.SetNull);
            
        modelBuilder.Entity<Employee>()
            .HasOne(e => e.WorkSchedule)
            .WithMany(ws => ws.Employees)
            .HasForeignKey(e => e.WorkScheduleId)
            .OnDelete(DeleteBehavior.SetNull);

        // WorkSchedule configuration
        modelBuilder.Entity<WorkSchedule>()
            .HasIndex(ws => new { ws.CompanyId, ws.Name })
            .IsUnique();
            
        modelBuilder.Entity<WorkSchedule>()
            .HasOne(ws => ws.Company)
            .WithMany(c => c.WorkSchedules)
            .HasForeignKey(ws => ws.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        // EmergencyContact configuration
        modelBuilder.Entity<EmergencyContact>()
            .HasOne(ec => ec.Employee)
            .WithMany(e => e.EmergencyContacts)
            .HasForeignKey(ec => ec.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        // DocumentRequirement configuration
        modelBuilder.Entity<DocumentRequirement>()
            .HasOne(dr => dr.Company)
            .WithMany()
            .HasForeignKey(dr => dr.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        // EmployeeDocument configuration
        modelBuilder.Entity<EmployeeDocument>()
            .HasOne(ed => ed.Employee)
            .WithMany(e => e.Documents)
            .HasForeignKey(ed => ed.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);
            
        modelBuilder.Entity<EmployeeDocument>()
            .HasOne(ed => ed.UploadedBy)
            .WithMany()
            .HasForeignKey(ed => ed.UploadedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<EmployeeDocument>()
            .HasOne(ed => ed.DocumentRequirement)
            .WithMany()
            .HasForeignKey(ed => ed.DocumentRequirementId)
            .OnDelete(DeleteBehavior.SetNull);

        // EmploymentHistory configuration
        modelBuilder.Entity<EmploymentHistory>()
            .HasOne(eh => eh.Employee)
            .WithMany(e => e.EmploymentHistories)
            .HasForeignKey(eh => eh.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);
            
        modelBuilder.Entity<EmploymentHistory>()
            .HasOne(eh => eh.CreatedBy)
            .WithMany()
            .HasForeignKey(eh => eh.CreatedByUserId)
            .OnDelete(DeleteBehavior.Restrict);

        // Attendance configuration
        modelBuilder.Entity<Attendance>()
            .HasIndex(a => new { a.EmployeeId, a.Date })
            .IsUnique();
            
        modelBuilder.Entity<Attendance>()
            .HasIndex(a => a.Date);
            
        modelBuilder.Entity<Attendance>()
            .HasIndex(a => a.Status);
            
        modelBuilder.Entity<Attendance>()
            .HasOne(a => a.Employee)
            .WithMany(e => e.AttendanceRecords)
            .HasForeignKey(a => a.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);
            
        modelBuilder.Entity<Attendance>()
            .HasOne(a => a.ModifiedBy)
            .WithMany()
            .HasForeignKey(a => a.ModifiedByUserId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Attendance>()
            .Property(a => a.WorkedHours)
            .HasPrecision(5, 2);

        // OvertimeRequest configuration
        modelBuilder.Entity<OvertimeRequest>()
            .HasOne(or => or.Employee)
            .WithMany(e => e.OvertimeRequests)
            .HasForeignKey(or => or.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);
            
        modelBuilder.Entity<OvertimeRequest>()
            .HasOne(or => or.Approver)
            .WithMany()
            .HasForeignKey(or => or.ApproverId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<OvertimeRequest>()
            .Property(or => or.ExpectedHours)
            .HasPrecision(4, 2);
            
        modelBuilder.Entity<OvertimeRequest>()
            .Property(or => or.ActualHours)
            .HasPrecision(4, 2);

        // WFHRequest configuration
        modelBuilder.Entity<WFHRequest>()
            .HasOne(wr => wr.Employee)
            .WithMany(e => e.WFHRequests)
            .HasForeignKey(wr => wr.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);
            
        modelBuilder.Entity<WFHRequest>()
            .HasOne(wr => wr.Approver)
            .WithMany()
            .HasForeignKey(wr => wr.ApproverId)
            .OnDelete(DeleteBehavior.Restrict);

        // AuditLog configuration
        modelBuilder.Entity<AuditLog>()
            .HasIndex(a => a.CompanyId);
        
        modelBuilder.Entity<AuditLog>()
            .HasIndex(a => a.EntityId);
        
        modelBuilder.Entity<AuditLog>()
            .HasIndex(a => new { a.EntityName, a.EntityId });
        
        modelBuilder.Entity<AuditLog>()
            .HasOne(a => a.Company)
            .WithMany()
            .HasForeignKey(a => a.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        // CustomField configurations
        modelBuilder.Entity<CustomFieldDefinition>()
            .HasIndex(cf => new { cf.CompanyId, cf.Key })
            .IsUnique();

        modelBuilder.Entity<EmployeeCustomValue>()
            .HasIndex(ecv => new { ecv.EmployeeId, ecv.CustomFieldId })
            .IsUnique();

        modelBuilder.Entity<EmployeeCustomValue>()
            .HasOne(ecv => ecv.Employee)
            .WithMany(e => e.CustomValues)
            .HasForeignKey(ecv => ecv.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<EmployeeCustomValue>()
            .HasOne(ecv => ecv.CustomField)
            .WithMany()
            .HasForeignKey(ecv => ecv.CustomFieldId)
            .OnDelete(DeleteBehavior.Cascade);

        // AssetAssignment configuration
        modelBuilder.Entity<AssetAssignment>()
            .HasOne(aa => aa.Employee)
            .WithMany()
            .HasForeignKey(aa => aa.EmployeeId)
            .OnDelete(DeleteBehavior.Restrict); // Don't delete history if employee deleted? Actually Cascade is fine if strictly linked. But Asset might need to be "Returned". Let's restrict to be safe.
        
        // Checklist configuration
        modelBuilder.Entity<OnboardingChecklist>()
            .HasOne(oc => oc.Employee)
            .WithMany(e => e.Checklists)
            .HasForeignKey(oc => oc.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<ChecklistItem>()
            .HasOne(ci => ci.Checklist)
            .WithMany(c => c.Items)
            .HasForeignKey(ci => ci.ChecklistId)
            .OnDelete(DeleteBehavior.Cascade);

        // ========== Sales Entity Configurations ==========



        // Customer configuration
        modelBuilder.Entity<Customer>()
            .HasIndex(c => c.CompanyId);
            
        modelBuilder.Entity<Customer>()
            .HasIndex(c => new { c.CompanyId, c.CompanyName });
            
        modelBuilder.Entity<Customer>()
            .HasIndex(c => new { c.CompanyId, c.IsDeleted });
            
        // Global query filter for soft delete AND company isolation
        modelBuilder.Entity<Customer>()
            .HasQueryFilter(c => !c.IsDeleted && (CurrentCompanyId == 0 || c.CompanyId == CurrentCompanyId));
            
        modelBuilder.Entity<Customer>()
            .HasOne(c => c.Company)
            .WithMany()
            .HasForeignKey(c => c.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Customer>()
            .HasOne(c => c.CreatedBy)
            .WithMany()
            .HasForeignKey(c => c.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Customer>()
            .HasOne(c => c.UpdatedBy)
            .WithMany()
            .HasForeignKey(c => c.UpdatedById)
            .OnDelete(DeleteBehavior.Restrict);

        // FollowUpReminder configuration
        modelBuilder.Entity<FollowUpReminder>()
            .HasIndex(f => f.CustomerId);
            
        modelBuilder.Entity<FollowUpReminder>()
            .HasIndex(f => new { f.ScheduledDate, f.IsCompleted });
            
        modelBuilder.Entity<FollowUpReminder>()
            .HasOne(f => f.Customer)
            .WithMany(c => c.FollowUpReminders)
            .HasForeignKey(f => f.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);
            
        modelBuilder.Entity<FollowUpReminder>()
            .HasOne(f => f.CreatedBy)
            .WithMany()
            .HasForeignKey(f => f.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<FollowUpReminder>()
            .HasOne(f => f.Company)
            .WithMany()
            .HasForeignKey(f => f.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        // ========== Quotation Entity Configurations ==========

        // Quotation configuration
        modelBuilder.Entity<Quotation>()
            .HasIndex(q => new { q.CompanyId, q.QuotationNo })
            .IsUnique();
            
        modelBuilder.Entity<Quotation>()
            .HasIndex(q => q.CompanyId);
            
        modelBuilder.Entity<Quotation>()
            .HasIndex(q => new { q.CompanyId, q.Status });
            
        modelBuilder.Entity<Quotation>()
            .HasIndex(q => new { q.CompanyId, q.CustomerId });
            
        modelBuilder.Entity<Quotation>()
            .HasIndex(q => new { q.CompanyId, q.IssueDate });
            
        // Quotation decimal precision
        modelBuilder.Entity<Quotation>()
            .Property(q => q.VatRate)
            .HasPrecision(5, 4);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.WithholdingTaxRate)
            .HasPrecision(5, 4);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.SpecialDiscountValue)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.PromotionAmount)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.Subtotal)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.TotalDiscount)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.TotalBeforeVat)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.VatAmount)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.GrandTotal)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.MaRate)
            .HasPrecision(5, 4);
            
        modelBuilder.Entity<Quotation>()
            .Property(q => q.MaAmount)
            .HasPrecision(18, 2);

        // Quotation relationships
        modelBuilder.Entity<Quotation>()
            .HasOne(q => q.Company)
            .WithMany()
            .HasForeignKey(q => q.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Quotation>()
            .HasOne(q => q.Customer)
            .WithMany()
            .HasForeignKey(q => q.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Quotation>()
            .HasOne(q => q.CreatedBy)
            .WithMany()
            .HasForeignKey(q => q.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Quotation>()
            .HasOne(q => q.UpdatedBy)
            .WithMany()
            .HasForeignKey(q => q.UpdatedById)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Quotation>()
            .HasOne(q => q.ApprovedBy)
            .WithMany()
            .HasForeignKey(q => q.ApprovedById)
            .OnDelete(DeleteBehavior.Restrict);

        // QuotationLineItem configuration
        modelBuilder.Entity<QuotationLineItem>()
            .HasIndex(li => li.QuotationId);
            
        modelBuilder.Entity<QuotationLineItem>()
            .Property(li => li.Quantity)
            .HasPrecision(12, 4);
            
        modelBuilder.Entity<QuotationLineItem>()
            .Property(li => li.UnitPrice)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<QuotationLineItem>()
            .Property(li => li.LineDiscountValue)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<QuotationLineItem>()
            .Property(li => li.LineAmount)
            .HasPrecision(18, 2);
            
        modelBuilder.Entity<QuotationLineItem>()
            .HasOne(li => li.Quotation)
            .WithMany(q => q.LineItems)
            .HasForeignKey(li => li.QuotationId)
            .OnDelete(DeleteBehavior.Cascade);

        // PaymentMilestone configuration
        modelBuilder.Entity<PaymentMilestone>()
            .HasIndex(pm => pm.QuotationId);
            
        modelBuilder.Entity<PaymentMilestone>()
            .Property(pm => pm.PaymentPercentage)
            .HasPrecision(5, 2);
            
        modelBuilder.Entity<PaymentMilestone>()
            .HasOne(pm => pm.Quotation)
            .WithMany(q => q.PaymentMilestones)
            .HasForeignKey(pm => pm.QuotationId)
            .OnDelete(DeleteBehavior.Cascade);

        // ========== Project Entity Configurations ==========

        // Project configuration
        modelBuilder.Entity<Project>()
            .HasIndex(p => new { p.CompanyId, p.Name });

        modelBuilder.Entity<Project>()
            .HasIndex(p => new { p.CompanyId, p.Status });
            
        modelBuilder.Entity<Project>()
            .HasIndex(p => new { p.CompanyId, p.CustomerId });

        modelBuilder.Entity<Project>()
            .HasOne(p => p.Company)
            .WithMany()
            .HasForeignKey(p => p.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Project>()
            .HasOne(p => p.Customer)
            .WithMany()
            .HasForeignKey(p => p.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Project>()
            .HasOne(p => p.Quotation)
            .WithMany()
            .HasForeignKey(p => p.QuotationId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<Project>()
            .HasOne(p => p.CreatedBy)
            .WithMany()
            .HasForeignKey(p => p.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Project>()
            .HasOne(p => p.UpdatedBy)
            .WithMany()
            .HasForeignKey(p => p.UpdatedById)
            .OnDelete(DeleteBehavior.Restrict);

        // ========== SalesNotification Entity Configurations ==========

        // SalesNotification configuration
        modelBuilder.Entity<SalesNotification>()
            .HasIndex(n => new { n.UserId, n.IsRead });
            
        modelBuilder.Entity<SalesNotification>()
            .HasIndex(n => new { n.ScheduledDate, n.IsDelivered });
            
        modelBuilder.Entity<SalesNotification>()
            .HasIndex(n => n.CompanyId);

        modelBuilder.Entity<SalesNotification>()
            .HasOne(n => n.User)
            .WithMany()
            .HasForeignKey(n => n.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<SalesNotification>()
            .HasOne(n => n.Company)
            .WithMany()
            .HasForeignKey(n => n.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        // ========== CatalogItem Entity Configurations ==========

        // CatalogItem configuration
        modelBuilder.Entity<CatalogItem>()
            .HasIndex(c => c.CompanyId);
            
        modelBuilder.Entity<CatalogItem>()
            .HasIndex(c => new { c.CompanyId, c.IsActive });
            
        modelBuilder.Entity<CatalogItem>()
            .HasIndex(c => new { c.CompanyId, c.Category });
            
        modelBuilder.Entity<CatalogItem>()
            .HasIndex(c => new { c.CompanyId, c.Sku })
            .HasFilter("\"Sku\" IS NOT NULL");

        modelBuilder.Entity<CatalogItem>()
            .Property(c => c.UnitPrice)
            .HasPrecision(18, 2);

        modelBuilder.Entity<CatalogItem>()
            .Property(c => c.MinPrice)
            .HasPrecision(18, 2);

        modelBuilder.Entity<CatalogItem>()
            .Property(c => c.MaxPrice)
            .HasPrecision(18, 2);

        modelBuilder.Entity<CatalogAttachment>()
            .HasOne(a => a.CatalogItem)
            .WithMany()
            .HasForeignKey(a => a.CatalogItemId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<CatalogItem>()
            .HasOne(c => c.Company)
            .WithMany()
            .HasForeignKey(c => c.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CatalogItem>()
            .HasOne(c => c.CreatedBy)
            .WithMany()
            .HasForeignKey(c => c.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<CatalogItem>()
            .HasOne(c => c.UpdatedBy)
            .WithMany()
            .HasForeignKey(c => c.UpdatedById)
            .OnDelete(DeleteBehavior.Restrict);

        // ========== Finance Entity Configurations ==========

        // Account configuration
        modelBuilder.Entity<Account>()
            .HasIndex(a => new { a.CompanyId, a.Code })
            .IsUnique();

        modelBuilder.Entity<Account>()
            .HasOne(a => a.Company)
            .WithMany()
            .HasForeignKey(a => a.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Account>()
            .HasOne(a => a.Parent)
            .WithMany(a => a.Children)
            .HasForeignKey(a => a.ParentId)
            .OnDelete(DeleteBehavior.Restrict);

        // DocumentSequence configuration
        modelBuilder.Entity<DocumentSequence>()
            .HasIndex(ds => new { ds.CompanyId, ds.DocumentType, ds.Year })
            .IsUnique();
            
        modelBuilder.Entity<DocumentSequence>()
            .HasOne(ds => ds.Company)
            .WithMany()
            .HasForeignKey(ds => ds.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        // AccountingPeriod configuration (Foundational)
        modelBuilder.Entity<AccountingPeriod>()
            .HasIndex(ap => new { ap.CompanyId, ap.Year, ap.Month })
            .IsUnique();
            
        modelBuilder.Entity<AccountingPeriod>()
            .HasOne(ap => ap.Company)
            .WithMany()
            .HasForeignKey(ap => ap.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<AccountingPeriod>()
            .HasOne(ap => ap.ClosedBy)
            .WithMany()
            .HasForeignKey(ap => ap.ClosedById)
            .OnDelete(DeleteBehavior.Restrict);
            
        // ApprovalLog configuration
        modelBuilder.Entity<ApprovalLog>()
            .HasIndex(al => new { al.CompanyId, al.DocumentType, al.DocumentId });
            
        modelBuilder.Entity<ApprovalLog>()
            .HasOne(al => al.User)
            .WithMany()
            .HasForeignKey(al => al.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        // FinanceInvoice configuration
        modelBuilder.Entity<FinanceInvoice>()
            .HasIndex(i => new { i.CompanyId, i.InvoiceNumber })
            .IsUnique();
            
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.VatRate).HasPrecision(5, 2);
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.WhtRate).HasPrecision(5, 2);
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.Subtotal).HasPrecision(18, 2);
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.DiscountValue).HasPrecision(18, 2);
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.TotalBeforeVat).HasPrecision(18, 2);
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.VatAmount).HasPrecision(18, 2);
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.WhtAmount).HasPrecision(18, 2);
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.GrandTotal).HasPrecision(18, 2);
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.PaidAmount).HasPrecision(18, 2);
        modelBuilder.Entity<FinanceInvoice>()
            .Property(i => i.RemainingAmount).HasPrecision(18, 2);

        modelBuilder.Entity<FinanceInvoice>()
            .HasOne(i => i.Company)
            .WithMany()
            .HasForeignKey(i => i.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<FinanceInvoice>()
            .HasOne(i => i.Customer)
            .WithMany()
            .HasForeignKey(i => i.CustomerId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<FinanceInvoice>()
            .HasOne(i => i.Quotation)
            .WithMany()
            .HasForeignKey(i => i.QuotationId)
            .OnDelete(DeleteBehavior.SetNull);
            
        modelBuilder.Entity<FinanceInvoice>()
            .HasOne(i => i.CreatedBy)
            .WithMany()
            .HasForeignKey(i => i.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<FinanceInvoice>()
            .HasOne(i => i.UpdatedBy)
            .WithMany()
            .HasForeignKey(i => i.UpdatedById)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<FinanceInvoice>()
            .HasOne(i => i.ApprovedBy)
            .WithMany()
            .HasForeignKey(i => i.ApprovedById)
            .OnDelete(DeleteBehavior.Restrict);

        // FinanceInvoiceLineItem configuration
        modelBuilder.Entity<FinanceInvoiceLineItem>()
            .Property(li => li.Quantity).HasPrecision(12, 4);
        modelBuilder.Entity<FinanceInvoiceLineItem>()
            .Property(li => li.UnitPrice).HasPrecision(18, 2);
        modelBuilder.Entity<FinanceInvoiceLineItem>()
            .Property(li => li.DiscountValue).HasPrecision(18, 2);
        modelBuilder.Entity<FinanceInvoiceLineItem>()
            .Property(li => li.LineTotal).HasPrecision(18, 2);
            
        modelBuilder.Entity<FinanceInvoiceLineItem>()
            .HasOne(li => li.Invoice)
            .WithMany(i => i.LineItems)
            .HasForeignKey(li => li.InvoiceId)
            .OnDelete(DeleteBehavior.Cascade);

        // Receipt configuration
        modelBuilder.Entity<Receipt>()
            .HasIndex(r => new { r.CompanyId, r.ReceiptNumber })
            .IsUnique();
            
        modelBuilder.Entity<Receipt>()
            .Property(r => r.TotalReceivedAmount).HasPrecision(18, 2);
            
        modelBuilder.Entity<Receipt>()
            .HasOne(r => r.Company)
            .WithMany()
            .HasForeignKey(r => r.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        // CustomerFinanceInfo configuration
        modelBuilder.Entity<CustomerFinanceInfo>()
            .HasIndex(cf => cf.CustomerId)
            .IsUnique();
            
        modelBuilder.Entity<CustomerFinanceInfo>()
            .HasOne(cf => cf.Customer)
            .WithOne()
            .HasForeignKey<CustomerFinanceInfo>(cf => cf.CustomerId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<CustomerFinanceInfo>()
            .HasOne(cf => cf.DefaultRevenueAccount)
            .WithMany()
            .HasForeignKey(cf => cf.DefaultRevenueAccountId)
            .OnDelete(DeleteBehavior.Restrict);

        // Vendor Configuration
        modelBuilder.Entity<Vendor>()
            .HasIndex(v => new { v.CompanyId, v.VendorCode })
            .IsUnique()
            .HasFilter("\"VendorCode\" IS NOT NULL");

        modelBuilder.Entity<Vendor>()
            .HasOne(v => v.Company)
            .WithMany()
            .HasForeignKey(v => v.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        // Bill Configuration
        modelBuilder.Entity<Bill>()
            .HasIndex(b => new { b.CompanyId, b.BillNumber })
            .IsUnique();

        modelBuilder.Entity<Bill>()
            .HasIndex(b => new { b.CompanyId, b.VendorId });

        modelBuilder.Entity<Bill>()
            .HasOne(b => b.Company)
            .WithMany()
            .HasForeignKey(b => b.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Bill>()
            .HasOne(b => b.Vendor)
            .WithMany()
            .HasForeignKey(b => b.VendorId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<BillLineItem>()
            .HasOne(bl => bl.Bill)
            .WithMany(b => b.LineItems)
            .HasForeignKey(bl => bl.BillId)
            .OnDelete(DeleteBehavior.Cascade);

        // PaymentVoucher Configuration
        modelBuilder.Entity<PaymentVoucher>()
            .HasIndex(pv => new { pv.CompanyId, pv.VoucherNumber })
            .IsUnique();

        modelBuilder.Entity<PaymentVoucher>()
            .HasOne(pv => pv.Company)
            .WithMany()
            .HasForeignKey(pv => pv.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<PaymentVoucher>()
            .HasOne(pv => pv.Vendor)
            .WithMany()
            .HasForeignKey(pv => pv.VendorId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<PaymentVoucherAllocation>()
            .HasOne(pa => pa.PaymentVoucher)
            .WithMany(pv => pv.Allocations)
            .HasForeignKey(pa => pa.PaymentVoucherId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<PaymentVoucherAllocation>()
            .HasOne(pa => pa.Bill)
            .WithMany(b => b.PaymentAllocations)
            .HasForeignKey(pa => pa.BillId)
            .OnDelete(DeleteBehavior.Restrict);
            
        modelBuilder.Entity<Receipt>()
            .HasOne(r => r.CreatedBy)
            .WithMany()
            .HasForeignKey(r => r.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);

        // ReceiptAllocation configuration
        modelBuilder.Entity<ReceiptAllocation>()
            .Property(ra => ra.AllocatedAmount).HasPrecision(18, 2);
        modelBuilder.Entity<ReceiptAllocation>()
            .Property(ra => ra.WhtDeductedAmount).HasPrecision(18, 2);
            
        modelBuilder.Entity<ReceiptAllocation>()
            .HasOne(ra => ra.Receipt)
            .WithMany(r => r.Allocations)
            .HasForeignKey(ra => ra.ReceiptId)
            .OnDelete(DeleteBehavior.Cascade);
            
        modelBuilder.Entity<ReceiptAllocation>()
            .HasOne(ra => ra.Invoice)
            .WithMany(i => i.ReceiptAllocations)
            .HasForeignKey(ra => ra.InvoiceId)
            .OnDelete(DeleteBehavior.Restrict);

        // JournalEntry Configuration
        modelBuilder.Entity<JournalEntry>()
            .HasIndex(j => new { j.CompanyId, j.JournalNumber })
            .IsUnique();
        
        modelBuilder.Entity<JournalEntry>()
             .HasIndex(j => new { j.CompanyId, j.Date });

        modelBuilder.Entity<JournalEntry>()
            .HasOne(j => j.Company)
            .WithMany()
            .HasForeignKey(j => j.CompanyId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<JournalEntry>()
            .HasOne(j => j.CreatedBy)
            .WithMany()
            .HasForeignKey(j => j.CreatedById)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<JournalEntry>()
            .HasOne(j => j.PostedBy)
            .WithMany()
            .HasForeignKey(j => j.PostedById)
            .OnDelete(DeleteBehavior.Restrict);

        // JournalEntryLine Configuration
        modelBuilder.Entity<JournalEntryLine>()
            .HasIndex(jl => jl.JournalEntryId);

        modelBuilder.Entity<JournalEntryLine>()
            .Property(jl => jl.Debit).HasPrecision(18, 2);
        
        modelBuilder.Entity<JournalEntryLine>()
            .Property(jl => jl.Credit).HasPrecision(18, 2);

        modelBuilder.Entity<JournalEntryLine>()
            .HasOne(jl => jl.JournalEntry)
            .WithMany(j => j.Lines)
            .HasForeignKey(jl => jl.JournalEntryId)
            .OnDelete(DeleteBehavior.Cascade);



        // DocumentFormatConfig
        modelBuilder.Entity<DocumentFormatConfig>()
            .HasIndex(d => new { d.CompanyId, d.DocumentType })
            .IsUnique();

        // ========== Multi-Company Isolation Filters ==========
        
        // Sales Entities
        modelBuilder.Entity<Quotation>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<Project>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<CatalogItem>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<SalesNotification>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);

        // Finance Entities
        modelBuilder.Entity<Account>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<DocumentSequence>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<ApprovalLog>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<AccountingPeriod>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<FinanceInvoice>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<Receipt>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<CustomerFinanceInfo>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CustomerId == 0 || e.Customer!.CompanyId == CurrentCompanyId); // Use Customer.CompanyId as proxy or assume joined
        // Note: CustomerFinanceInfo doesn't have CompanyId directly? Let's check. 
        // It extends Sales.Customer. If it has CompanyId, use it. If not, rely on Customer filter inheritance?
        // Actually CustomerFinanceInfo uses CustomerId as PK/FK.
        // It does NOT have CompanyId usually because it's 1:1 with Customer.
        // But let's check definition to be safe. If it doesn't have CompanyId, we can't filter easily without Include/Join behavior which QueryFilters support but can be tricky.
        // Since we filter Customer, and CustomerFinanceInfo is accessed VIA Customer usually, it's implicitly filtered.
        // But if accessed directly, we might see others. 
        // Let's Skip CustomerFinanceInfo filter for now and rely on Customer filter if possible, OR use navigation property if EF supports it.
        // EF supports navigation in filters.
        
        modelBuilder.Entity<Vendor>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<Bill>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<PaymentVoucher>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<JournalEntry>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CompanyId == CurrentCompanyId);

        // Child Entity Filters (Fix for EF Core Warnings)
        modelBuilder.Entity<BillLineItem>().HasQueryFilter(e => CurrentCompanyId == 0 || e.Bill.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<FinanceInvoiceLineItem>().HasQueryFilter(e => CurrentCompanyId == 0 || e.Invoice.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<JournalEntryLine>().HasQueryFilter(e => CurrentCompanyId == 0 || e.JournalEntry.CompanyId == CurrentCompanyId);
        
        // Allocations
        modelBuilder.Entity<PaymentVoucherAllocation>().HasQueryFilter(e => CurrentCompanyId == 0 || e.PaymentVoucher.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<ReceiptAllocation>().HasQueryFilter(e => CurrentCompanyId == 0 || e.Receipt.CompanyId == CurrentCompanyId);
        
        // Sales Child Entities
        modelBuilder.Entity<CatalogAttachment>().HasQueryFilter(e => CurrentCompanyId == 0 || e.CatalogItem.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<FollowUpReminder>().HasQueryFilter(e => CurrentCompanyId == 0 || e.Customer.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<PaymentMilestone>().HasQueryFilter(e => CurrentCompanyId == 0 || e.Quotation.CompanyId == CurrentCompanyId);
        modelBuilder.Entity<QuotationLineItem>().HasQueryFilter(e => CurrentCompanyId == 0 || e.Quotation.CompanyId == CurrentCompanyId);
        
        // Customer Info
        modelBuilder.Entity<CustomerFinanceInfo>().HasQueryFilter(e => CurrentCompanyId == 0 || e.Customer.CompanyId == CurrentCompanyId);

        // ========== Employee CV Entity Configurations ==========

        // EmployeeCV configuration (1:1 with Employee)
        modelBuilder.Entity<EmployeeCV>()
            .HasIndex(cv => cv.EmployeeId)
            .IsUnique();

        modelBuilder.Entity<EmployeeCV>()
            .HasOne(cv => cv.Employee)
            .WithOne()
            .HasForeignKey<EmployeeCV>(cv => cv.EmployeeId)
            .OnDelete(DeleteBehavior.Cascade);

        // CVExperience configuration
        modelBuilder.Entity<CVExperience>()
            .HasIndex(e => e.EmployeeCVId);

        modelBuilder.Entity<CVExperience>()
            .HasOne(e => e.EmployeeCV)
            .WithMany(cv => cv.Experiences)
            .HasForeignKey(e => e.EmployeeCVId)
            .OnDelete(DeleteBehavior.Cascade);

        // CVSkill configuration
        modelBuilder.Entity<CVSkill>()
            .HasIndex(s => s.EmployeeCVId);

        modelBuilder.Entity<CVSkill>()
            .HasOne(s => s.EmployeeCV)
            .WithMany(cv => cv.Skills)
            .HasForeignKey(s => s.EmployeeCVId)
            .OnDelete(DeleteBehavior.Cascade);

        // CVEducation configuration
        modelBuilder.Entity<CVEducation>()
            .HasIndex(ed => ed.EmployeeCVId);

        modelBuilder.Entity<CVEducation>()
            .HasOne(ed => ed.EmployeeCV)
            .WithMany(cv => cv.Educations)
            .HasForeignKey(ed => ed.EmployeeCVId)
            .OnDelete(DeleteBehavior.Cascade);

        // CVLanguage configuration
        modelBuilder.Entity<CVLanguage>()
            .HasIndex(l => l.EmployeeCVId);

        modelBuilder.Entity<CVLanguage>()
            .HasOne(l => l.EmployeeCV)
            .WithMany(cv => cv.Languages)
            .HasForeignKey(l => l.EmployeeCVId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

