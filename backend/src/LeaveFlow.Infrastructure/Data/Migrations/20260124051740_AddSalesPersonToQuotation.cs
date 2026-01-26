using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LeaveFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddSalesPersonToQuotation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SalesPersonEmail",
                table: "Quotations",
                type: "character varying(255)",
                maxLength: 255,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SalesPersonName",
                table: "Quotations",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "SalesPersonPhone",
                table: "Quotations",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SalesPersonEmail",
                table: "Quotations");

            migrationBuilder.DropColumn(
                name: "SalesPersonName",
                table: "Quotations");

            migrationBuilder.DropColumn(
                name: "SalesPersonPhone",
                table: "Quotations");
        }
    }
}
