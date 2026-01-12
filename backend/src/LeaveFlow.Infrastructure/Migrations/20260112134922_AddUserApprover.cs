using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LeaveFlow.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddUserApprover : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ApproverId",
                table: "Users",
                type: "integer",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_ApproverId",
                table: "Users",
                column: "ApproverId");

            migrationBuilder.AddForeignKey(
                name: "FK_Users_Users_ApproverId",
                table: "Users",
                column: "ApproverId",
                principalTable: "Users",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Users_Users_ApproverId",
                table: "Users");

            migrationBuilder.DropIndex(
                name: "IX_Users_ApproverId",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "ApproverId",
                table: "Users");
        }
    }
}
