using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LeaveFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddTaxIdToCompany : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "TaxId",
                table: "Companies",
                type: "character varying(50)",
                maxLength: 50,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "TaxId",
                table: "Companies");
        }
    }
}
