using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BattleTanks_Backend.Migrations
{
    /// <inheritdoc />
    public partial class AddIndexesToModels : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_Users_Email",
                table: "Users",
                column: "Email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_Username",
                table: "Users",
                column: "Username",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_GameRooms_Status",
                table: "GameRooms",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_GameMatches_StartTime",
                table: "GameMatches",
                column: "StartTime");

            migrationBuilder.CreateIndex(
                name: "IX_GameMatches_Status",
                table: "GameMatches",
                column: "Status");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Users_Email",
                table: "Users");

            migrationBuilder.DropIndex(
                name: "IX_Users_Username",
                table: "Users");

            migrationBuilder.DropIndex(
                name: "IX_GameRooms_Status",
                table: "GameRooms");

            migrationBuilder.DropIndex(
                name: "IX_GameMatches_StartTime",
                table: "GameMatches");

            migrationBuilder.DropIndex(
                name: "IX_GameMatches_Status",
                table: "GameMatches");
        }
    }
}
