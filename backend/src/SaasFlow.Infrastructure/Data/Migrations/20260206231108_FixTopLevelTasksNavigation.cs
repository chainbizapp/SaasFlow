using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class FixTopLevelTasksNavigation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PMProjectTasks_PMProjects_PMProjectId",
                table: "PMProjectTasks");

            migrationBuilder.DropIndex(
                name: "IX_PMProjectTasks_PMProjectId",
                table: "PMProjectTasks");

            migrationBuilder.DropColumn(
                name: "PMProjectId",
                table: "PMProjectTasks");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PMProjectId",
                table: "PMProjectTasks",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_PMProjectTasks_PMProjectId",
                table: "PMProjectTasks",
                column: "PMProjectId");

            migrationBuilder.AddForeignKey(
                name: "FK_PMProjectTasks_PMProjects_PMProjectId",
                table: "PMProjectTasks",
                column: "PMProjectId",
                principalTable: "PMProjects",
                principalColumn: "Id");
        }
    }
}
