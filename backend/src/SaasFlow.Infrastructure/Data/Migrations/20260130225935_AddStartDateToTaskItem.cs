using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddStartDateToTaskItem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "StartDate",
                table: "TaskItems",
                type: "timestamp without time zone",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "StartDate",
                table: "TaskItems");
        }
    }
}
