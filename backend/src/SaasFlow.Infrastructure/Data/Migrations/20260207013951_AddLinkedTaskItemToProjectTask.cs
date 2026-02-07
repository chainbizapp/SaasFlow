using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddLinkedTaskItemToProjectTask : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "LinkedTaskItemId",
                table: "PMProjectTasks",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_PMProjectTasks_LinkedTaskItemId",
                table: "PMProjectTasks",
                column: "LinkedTaskItemId");

            migrationBuilder.AddForeignKey(
                name: "FK_PMProjectTasks_TaskItems_LinkedTaskItemId",
                table: "PMProjectTasks",
                column: "LinkedTaskItemId",
                principalTable: "TaskItems",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PMProjectTasks_TaskItems_LinkedTaskItemId",
                table: "PMProjectTasks");

            migrationBuilder.DropIndex(
                name: "IX_PMProjectTasks_LinkedTaskItemId",
                table: "PMProjectTasks");

            migrationBuilder.DropColumn(
                name: "LinkedTaskItemId",
                table: "PMProjectTasks");
        }
    }
}
