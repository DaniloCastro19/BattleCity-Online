using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

[Index(nameof(Email), IsUnique = true)]
[Index(nameof(Username), IsUnique = true)]
public class User
{
    [Key]
    public Guid UserId { get; set; }

    [Required]
    public required string Username { get; set; }
    [Required]
    public required string Email { get; set; }
    [Required]
    public required string PasswordHash { get; set; }
    [Required]
    public required string PasswordSalt { get; set; }

    // Rooms where user is host 
    public virtual ICollection<GameRoom> HostedGameRooms { get; set; } = new List<GameRoom>();
    // Rooms where user has join 
    public virtual ICollection<GameRoomPlayer> GameRooms { get; set; } = new List<GameRoomPlayer>();

}
