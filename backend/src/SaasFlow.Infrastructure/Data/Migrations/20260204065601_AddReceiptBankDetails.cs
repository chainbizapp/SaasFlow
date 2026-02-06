using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddReceiptBankDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "BankBranch",
                table: "Receipts",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "BankName",
                table: "Receipts",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "ChequeDate",
                table: "Receipts",
                type: "timestamp without time zone",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BankBranch",
                table: "Receipts");

            migrationBuilder.DropColumn(
                name: "BankName",
                table: "Receipts");

            migrationBuilder.DropColumn(
                name: "ChequeDate",
                table: "Receipts");
        }
    }
}
