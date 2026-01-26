using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LeaveFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPaymentMilestoneAlerts : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "AlertEnabled",
                table: "PaymentMilestones",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<int>(
                name: "NotifyBeforeDays",
                table: "PaymentMilestones",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "TargetDate",
                table: "PaymentMilestones",
                type: "timestamp without time zone",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AlertEnabled",
                table: "PaymentMilestones");

            migrationBuilder.DropColumn(
                name: "NotifyBeforeDays",
                table: "PaymentMilestones");

            migrationBuilder.DropColumn(
                name: "TargetDate",
                table: "PaymentMilestones");
        }
    }
}
