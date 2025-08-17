using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

public class GameRoom
{

    [Key]
    public Guid RoomId { get; set; }

    [Required]
    public required string Name { get; set; }

    [ForeignKey("User")]
    public required string HostName { get; set; }

    [Range(2,8)]
    public int MaxPlayers { get; set; } = 4;

    public int CurrentPlayers { get; set; } = 1;

    public RoomStatus Status { get; set; } = RoomStatus.Waiting;

}
