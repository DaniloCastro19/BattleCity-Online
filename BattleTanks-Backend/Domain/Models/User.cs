using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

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
    [NotMapped]
    public virtual ICollection<GameRoom> HostedGameRooms { get; set; } = new List<GameRoom>();
    // Rooms where user has join 
    [NotMapped]

    public virtual ICollection<GameRoomPlayer> GameRooms { get; set; } = new List<GameRoomPlayer>();

}
