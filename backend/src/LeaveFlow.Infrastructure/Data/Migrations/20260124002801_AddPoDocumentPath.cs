using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LeaveFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddPoDocumentPath : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PoDocumentPath",
                table: "FinanceInvoices",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PoDocumentPath",
                table: "FinanceInvoices");
        }
    }
}
