using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace SaasFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPMProjectMembers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_JournalEntries_Users_CreatedById",
                table: "JournalEntries");

            migrationBuilder.DropForeignKey(
                name: "FK_JournalEntries_Users_PostedById",
                table: "JournalEntries");

            migrationBuilder.DropForeignKey(
                name: "FK_Receipts_Users_CreatedById",
                table: "Receipts");

            migrationBuilder.DropIndex(
                name: "IX_Vendors_CompanyId_VendorCode",
                table: "Vendors");

            migrationBuilder.DropIndex(
                name: "IX_SalesNotifications_ScheduledDate_IsDelivered",
                table: "SalesNotifications");

            migrationBuilder.DropIndex(
                name: "IX_SalesNotifications_UserId_IsRead",
                table: "SalesNotifications");

            migrationBuilder.DropIndex(
                name: "IX_Receipts_CompanyId_ReceiptNumber",
                table: "Receipts");

            migrationBuilder.DropIndex(
                name: "IX_Quotations_CompanyId_CustomerId",
                table: "Quotations");

            migrationBuilder.DropIndex(
                name: "IX_Quotations_CompanyId_IssueDate",
                table: "Quotations");

            migrationBuilder.DropIndex(
                name: "IX_Quotations_CompanyId_QuotationNo",
                table: "Quotations");

            migrationBuilder.DropIndex(
                name: "IX_Quotations_CompanyId_Status",
                table: "Quotations");

            migrationBuilder.DropIndex(
                name: "IX_Projects_CompanyId_CustomerId",
                table: "Projects");

            migrationBuilder.DropIndex(
                name: "IX_Projects_CompanyId_Name",
                table: "Projects");

            migrationBuilder.DropIndex(
                name: "IX_Projects_CompanyId_Status",
                table: "Projects");

            migrationBuilder.DropIndex(
                name: "IX_PMProjectTasks_ProjectId_Path",
                table: "PMProjectTasks");

            migrationBuilder.DropIndex(
                name: "IX_PaymentVouchers_CompanyId_VoucherNumber",
                table: "PaymentVouchers");

            migrationBuilder.DropIndex(
                name: "IX_JournalEntries_CompanyId_Date",
                table: "JournalEntries");

            migrationBuilder.DropIndex(
                name: "IX_JournalEntries_CompanyId_JournalNumber",
                table: "JournalEntries");

            migrationBuilder.DropIndex(
                name: "IX_FollowUpReminders_ScheduledDate_IsCompleted",
                table: "FollowUpReminders");

            migrationBuilder.DropIndex(
                name: "IX_FinanceInvoices_CompanyId_InvoiceNumber",
                table: "FinanceInvoices");

            migrationBuilder.DropIndex(
                name: "IX_Employees_Status",
                table: "Employees");

            migrationBuilder.DropIndex(
                name: "IX_DocumentSequences_CompanyId_DocumentType_Year",
                table: "DocumentSequences");

            migrationBuilder.DropIndex(
                name: "IX_DocumentFormatConfigs_CompanyId_DocumentType",
                table: "DocumentFormatConfigs");

            migrationBuilder.DropIndex(
                name: "IX_Customers_CompanyId_CompanyName",
                table: "Customers");

            migrationBuilder.DropIndex(
                name: "IX_Customers_CompanyId_IsDeleted",
                table: "Customers");

            migrationBuilder.DropIndex(
                name: "IX_CatalogItems_CompanyId_Category",
                table: "CatalogItems");

            migrationBuilder.DropIndex(
                name: "IX_CatalogItems_CompanyId_IsActive",
                table: "CatalogItems");

            migrationBuilder.DropIndex(
                name: "IX_CatalogItems_CompanyId_Sku",
                table: "CatalogItems");

            migrationBuilder.DropIndex(
                name: "IX_Bills_CompanyId_BillNumber",
                table: "Bills");

            migrationBuilder.DropIndex(
                name: "IX_Bills_CompanyId_VendorId",
                table: "Bills");

            migrationBuilder.DropIndex(
                name: "IX_AuditLogs_EntityId",
                table: "AuditLogs");

            migrationBuilder.DropIndex(
                name: "IX_AuditLogs_EntityName_EntityId",
                table: "AuditLogs");

            migrationBuilder.DropIndex(
                name: "IX_Attendances_Date",
                table: "Attendances");

            migrationBuilder.DropIndex(
                name: "IX_Attendances_Status",
                table: "Attendances");

            migrationBuilder.DropIndex(
                name: "IX_ApprovalLogs_CompanyId_DocumentType_DocumentId",
                table: "ApprovalLogs");

            migrationBuilder.DropIndex(
                name: "IX_Accounts_CompanyId_Code",
                table: "Accounts");

            migrationBuilder.DropIndex(
                name: "IX_AccountingPeriods_CompanyId_Year_Month",
                table: "AccountingPeriods");

            migrationBuilder.AlterColumn<string>(
                name: "Status",
                table: "PMProjectTasks",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Backlog",
                oldClrType: typeof(string),
                oldType: "character varying(20)",
                oldMaxLength: 20,
                oldDefaultValue: "NotStarted");

            migrationBuilder.CreateTable(
                name: "PMProjectMembers",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ProjectId = table.Column<int>(type: "integer", nullable: false),
                    UserId = table.Column<int>(type: "integer", nullable: false),
                    ProjectRole = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    JoinedAt = table.Column<DateTime>(type: "timestamp without time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PMProjectMembers", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PMProjectMembers_PMProjects_ProjectId",
                        column: x => x.ProjectId,
                        principalTable: "PMProjects",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PMProjectMembers_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Vendors_CompanyId",
                table: "Vendors",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_SalesNotifications_UserId",
                table: "SalesNotifications",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Receipts_CompanyId",
                table: "Receipts",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Projects_CompanyId",
                table: "Projects",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_PaymentVouchers_CompanyId",
                table: "PaymentVouchers",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_JournalEntries_CompanyId",
                table: "JournalEntries",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_FinanceInvoices_CompanyId",
                table: "FinanceInvoices",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_DocumentSequences_CompanyId",
                table: "DocumentSequences",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_DocumentFormatConfigs_CompanyId",
                table: "DocumentFormatConfigs",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Bills_CompanyId",
                table: "Bills",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_ApprovalLogs_CompanyId",
                table: "ApprovalLogs",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_Accounts_CompanyId",
                table: "Accounts",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_AccountingPeriods_CompanyId",
                table: "AccountingPeriods",
                column: "CompanyId");

            migrationBuilder.CreateIndex(
                name: "IX_PMProjectMembers_ProjectId_UserId",
                table: "PMProjectMembers",
                columns: new[] { "ProjectId", "UserId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PMProjectMembers_UserId",
                table: "PMProjectMembers",
                column: "UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_JournalEntries_Users_CreatedById",
                table: "JournalEntries",
                column: "CreatedById",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_JournalEntries_Users_PostedById",
                table: "JournalEntries",
                column: "PostedById",
                principalTable: "Users",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Receipts_Users_CreatedById",
                table: "Receipts",
                column: "CreatedById",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_JournalEntries_Users_CreatedById",
                table: "JournalEntries");

            migrationBuilder.DropForeignKey(
                name: "FK_JournalEntries_Users_PostedById",
                table: "JournalEntries");

            migrationBuilder.DropForeignKey(
                name: "FK_Receipts_Users_CreatedById",
                table: "Receipts");

            migrationBuilder.DropTable(
                name: "PMProjectMembers");

            migrationBuilder.DropIndex(
                name: "IX_Vendors_CompanyId",
                table: "Vendors");

            migrationBuilder.DropIndex(
                name: "IX_SalesNotifications_UserId",
                table: "SalesNotifications");

            migrationBuilder.DropIndex(
                name: "IX_Receipts_CompanyId",
                table: "Receipts");

            migrationBuilder.DropIndex(
                name: "IX_Projects_CompanyId",
                table: "Projects");

            migrationBuilder.DropIndex(
                name: "IX_PaymentVouchers_CompanyId",
                table: "PaymentVouchers");

            migrationBuilder.DropIndex(
                name: "IX_JournalEntries_CompanyId",
                table: "JournalEntries");

            migrationBuilder.DropIndex(
                name: "IX_FinanceInvoices_CompanyId",
                table: "FinanceInvoices");

            migrationBuilder.DropIndex(
                name: "IX_DocumentSequences_CompanyId",
                table: "DocumentSequences");

            migrationBuilder.DropIndex(
                name: "IX_DocumentFormatConfigs_CompanyId",
                table: "DocumentFormatConfigs");

            migrationBuilder.DropIndex(
                name: "IX_Bills_CompanyId",
                table: "Bills");

            migrationBuilder.DropIndex(
                name: "IX_ApprovalLogs_CompanyId",
                table: "ApprovalLogs");

            migrationBuilder.DropIndex(
                name: "IX_Accounts_CompanyId",
                table: "Accounts");

            migrationBuilder.DropIndex(
                name: "IX_AccountingPeriods_CompanyId",
                table: "AccountingPeriods");

            migrationBuilder.AlterColumn<string>(
                name: "Status",
                table: "PMProjectTasks",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "NotStarted",
                oldClrType: typeof(string),
                oldType: "character varying(20)",
                oldMaxLength: 20,
                oldDefaultValue: "Backlog");

            migrationBuilder.CreateIndex(
                name: "IX_Vendors_CompanyId_VendorCode",
                table: "Vendors",
                columns: new[] { "CompanyId", "VendorCode" },
                unique: true,
                filter: "\"VendorCode\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_SalesNotifications_ScheduledDate_IsDelivered",
                table: "SalesNotifications",
                columns: new[] { "ScheduledDate", "IsDelivered" });

            migrationBuilder.CreateIndex(
                name: "IX_SalesNotifications_UserId_IsRead",
                table: "SalesNotifications",
                columns: new[] { "UserId", "IsRead" });

            migrationBuilder.CreateIndex(
                name: "IX_Receipts_CompanyId_ReceiptNumber",
                table: "Receipts",
                columns: new[] { "CompanyId", "ReceiptNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Quotations_CompanyId_CustomerId",
                table: "Quotations",
                columns: new[] { "CompanyId", "CustomerId" });

            migrationBuilder.CreateIndex(
                name: "IX_Quotations_CompanyId_IssueDate",
                table: "Quotations",
                columns: new[] { "CompanyId", "IssueDate" });

            migrationBuilder.CreateIndex(
                name: "IX_Quotations_CompanyId_QuotationNo",
                table: "Quotations",
                columns: new[] { "CompanyId", "QuotationNo" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Quotations_CompanyId_Status",
                table: "Quotations",
                columns: new[] { "CompanyId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_Projects_CompanyId_CustomerId",
                table: "Projects",
                columns: new[] { "CompanyId", "CustomerId" });

            migrationBuilder.CreateIndex(
                name: "IX_Projects_CompanyId_Name",
                table: "Projects",
                columns: new[] { "CompanyId", "Name" });

            migrationBuilder.CreateIndex(
                name: "IX_Projects_CompanyId_Status",
                table: "Projects",
                columns: new[] { "CompanyId", "Status" });

            migrationBuilder.CreateIndex(
                name: "IX_PMProjectTasks_ProjectId_Path",
                table: "PMProjectTasks",
                columns: new[] { "ProjectId", "Path" });

            migrationBuilder.CreateIndex(
                name: "IX_PaymentVouchers_CompanyId_VoucherNumber",
                table: "PaymentVouchers",
                columns: new[] { "CompanyId", "VoucherNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_JournalEntries_CompanyId_Date",
                table: "JournalEntries",
                columns: new[] { "CompanyId", "Date" });

            migrationBuilder.CreateIndex(
                name: "IX_JournalEntries_CompanyId_JournalNumber",
                table: "JournalEntries",
                columns: new[] { "CompanyId", "JournalNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_FollowUpReminders_ScheduledDate_IsCompleted",
                table: "FollowUpReminders",
                columns: new[] { "ScheduledDate", "IsCompleted" });

            migrationBuilder.CreateIndex(
                name: "IX_FinanceInvoices_CompanyId_InvoiceNumber",
                table: "FinanceInvoices",
                columns: new[] { "CompanyId", "InvoiceNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Employees_Status",
                table: "Employees",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_DocumentSequences_CompanyId_DocumentType_Year",
                table: "DocumentSequences",
                columns: new[] { "CompanyId", "DocumentType", "Year" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_DocumentFormatConfigs_CompanyId_DocumentType",
                table: "DocumentFormatConfigs",
                columns: new[] { "CompanyId", "DocumentType" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Customers_CompanyId_CompanyName",
                table: "Customers",
                columns: new[] { "CompanyId", "CompanyName" });

            migrationBuilder.CreateIndex(
                name: "IX_Customers_CompanyId_IsDeleted",
                table: "Customers",
                columns: new[] { "CompanyId", "IsDeleted" });

            migrationBuilder.CreateIndex(
                name: "IX_CatalogItems_CompanyId_Category",
                table: "CatalogItems",
                columns: new[] { "CompanyId", "Category" });

            migrationBuilder.CreateIndex(
                name: "IX_CatalogItems_CompanyId_IsActive",
                table: "CatalogItems",
                columns: new[] { "CompanyId", "IsActive" });

            migrationBuilder.CreateIndex(
                name: "IX_CatalogItems_CompanyId_Sku",
                table: "CatalogItems",
                columns: new[] { "CompanyId", "Sku" },
                filter: "\"Sku\" IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "IX_Bills_CompanyId_BillNumber",
                table: "Bills",
                columns: new[] { "CompanyId", "BillNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Bills_CompanyId_VendorId",
                table: "Bills",
                columns: new[] { "CompanyId", "VendorId" });

            migrationBuilder.CreateIndex(
                name: "IX_AuditLogs_EntityId",
                table: "AuditLogs",
                column: "EntityId");

            migrationBuilder.CreateIndex(
                name: "IX_AuditLogs_EntityName_EntityId",
                table: "AuditLogs",
                columns: new[] { "EntityName", "EntityId" });

            migrationBuilder.CreateIndex(
                name: "IX_Attendances_Date",
                table: "Attendances",
                column: "Date");

            migrationBuilder.CreateIndex(
                name: "IX_Attendances_Status",
                table: "Attendances",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_ApprovalLogs_CompanyId_DocumentType_DocumentId",
                table: "ApprovalLogs",
                columns: new[] { "CompanyId", "DocumentType", "DocumentId" });

            migrationBuilder.CreateIndex(
                name: "IX_Accounts_CompanyId_Code",
                table: "Accounts",
                columns: new[] { "CompanyId", "Code" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AccountingPeriods_CompanyId_Year_Month",
                table: "AccountingPeriods",
                columns: new[] { "CompanyId", "Year", "Month" },
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_JournalEntries_Users_CreatedById",
                table: "JournalEntries",
                column: "CreatedById",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_JournalEntries_Users_PostedById",
                table: "JournalEntries",
                column: "PostedById",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Receipts_Users_CreatedById",
                table: "Receipts",
                column: "CreatedById",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
