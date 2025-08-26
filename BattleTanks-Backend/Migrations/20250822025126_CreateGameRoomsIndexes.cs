using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BattleTanks_Backend.Migrations
{
    /// <inheritdoc />
    public partial class CreateGameRoomsIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_GameRooms_Name_HostName_CurrentPlayers_MaxPlayers",
                table: "GameRooms",
                columns: new[] { "Name", "HostName", "CurrentPlayers", "MaxPlayers" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_GameRooms_Name_HostName_CurrentPlayers_MaxPlayers",
                table: "GameRooms");
        }
    }
}
