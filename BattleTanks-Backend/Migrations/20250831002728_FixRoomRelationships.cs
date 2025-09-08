using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BattleTanks_Backend.Migrations
{
    /// <inheritdoc />
    public partial class FixRoomRelationships : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "GameRooms",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "GameStartedAt",
                table: "GameRooms",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "HostId",
                table: "GameRooms",
                type: "uuid",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"));

            migrationBuilder.CreateIndex(
                name: "IX_GameRooms_HostId",
                table: "GameRooms",
                column: "HostId");

            migrationBuilder.AddForeignKey(
                name: "FK_GameRooms_Users_HostId",
                table: "GameRooms",
                column: "HostId",
                principalTable: "Users",
                principalColumn: "UserId",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_GameRooms_Users_HostId",
                table: "GameRooms");

            migrationBuilder.DropIndex(
                name: "IX_GameRooms_HostId",
                table: "GameRooms");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "GameRooms");

            migrationBuilder.DropColumn(
                name: "GameStartedAt",
                table: "GameRooms");

            migrationBuilder.DropColumn(
                name: "HostId",
                table: "GameRooms");
        }
    }
}
