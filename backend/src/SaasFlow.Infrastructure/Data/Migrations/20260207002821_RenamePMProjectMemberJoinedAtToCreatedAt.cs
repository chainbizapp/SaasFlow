using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class RenamePMProjectMemberJoinedAtToCreatedAt : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "JoinedAt",
                table: "PMProjectMembers",
                newName: "CreatedAt");

            migrationBuilder.AlterColumn<int>(
                name: "ResponsibleUserId",
                table: "PMProjectTasks",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "PMProjectMembers",
                newName: "JoinedAt");

            migrationBuilder.AlterColumn<int>(
                name: "ResponsibleUserId",
                table: "PMProjectTasks",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);
        }
    }
}
