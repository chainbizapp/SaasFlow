using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace LeaveFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class MigrateQuotationSequenceToDocumentSequence : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(
                @"INSERT INTO ""DocumentSequences"" (""CompanyId"", ""DocumentType"", ""Year"", ""Prefix"", ""LastNumber"")
                  SELECT ""CompanyId"", 0, ""Year"", 'QT', ""LastNumber""
                  FROM ""QuotationSequences"" qs
                  WHERE NOT EXISTS (
                      SELECT 1 FROM ""DocumentSequences"" ds 
                      WHERE ds.""CompanyId"" = qs.""CompanyId"" 
                      AND ds.""DocumentType"" = 0 
                      AND ds.""Year"" = qs.""Year""
                  );");

            migrationBuilder.DropTable(
                name: "QuotationSequences");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "QuotationSequences",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    CompanyId = table.Column<int>(type: "integer", nullable: false),
                    LastNumber = table.Column<int>(type: "integer", nullable: false),
                    Year = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QuotationSequences", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_QuotationSequences_CompanyId_Year",
                table: "QuotationSequences",
                columns: new[] { "CompanyId", "Year" },
                unique: true);
        }
    }
}
