using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFlow.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class UpdateTaskTrackingOwnerIdType : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("ALTER TABLE \"TaskItems\" ALTER COLUMN \"OwnerId\" TYPE integer USING (CASE WHEN \"OwnerId\" ~ '^[0-9]+$' THEN \"OwnerId\"::integer ELSE NULL END);");

            migrationBuilder.AddColumn<DateTime>(
                name: "TargetDate",
                table: "TaskItems",
                type: "timestamp without time zone",
                nullable: true);

            migrationBuilder.Sql("ALTER TABLE \"TaskEvidences\" ALTER COLUMN \"UploadedBy\" TYPE integer USING (CASE WHEN \"UploadedBy\" ~ '^[0-9]+$' THEN \"UploadedBy\"::integer ELSE 0 END);");

            migrationBuilder.Sql("ALTER TABLE \"TaskActivityLogs\" ALTER COLUMN \"ActorId\" TYPE integer USING (CASE WHEN \"ActorId\" ~ '^[0-9]+$' THEN \"ActorId\"::integer ELSE 0 END);");

            migrationBuilder.AddForeignKey(
                name: "FK_TaskBoards_Companies_CompanyId",
                table: "TaskBoards",
                column: "CompanyId",
                principalTable: "Companies",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_TaskItems_Users_OwnerId",
                table: "TaskItems",
                column: "OwnerId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TaskBoards_Companies_CompanyId",
                table: "TaskBoards");

            migrationBuilder.DropForeignKey(
                name: "FK_TaskItems_Users_OwnerId",
                table: "TaskItems");

            migrationBuilder.DropColumn(
                name: "TargetDate",
                table: "TaskItems");

            migrationBuilder.AlterColumn<string>(
                name: "OwnerId",
                table: "TaskItems",
                type: "text",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "UploadedBy",
                table: "TaskEvidences",
                type: "text",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AlterColumn<string>(
                name: "ActorId",
                table: "TaskActivityLogs",
                type: "text",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer");
        }
    }
}
