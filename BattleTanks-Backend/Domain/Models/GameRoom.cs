using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

[Index(nameof(Name), nameof(HostName), nameof(CurrentPlayers), nameof(MaxPlayers))]
[Index(nameof(Status))]
[Index(nameof(HostId))]
public class GameRoom
{

    [Key]
    public Guid RoomId { get; set; }

    [Required]
    public required string Name { get; set; }

    [ForeignKey("Host")]
    public Guid HostId { get; set; }
    public virtual User Host { get; set; } = null!;

    public required string HostName { get; set; }

    [Range(2, 8)]
    public int MaxPlayers { get; set; } = 4;

    public int CurrentPlayers { get; set; } = 1;

    [Column(TypeName = "varchar(24)")]
    public RoomStatus Status { get; set; } = RoomStatus.Waiting;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? GameStartedAt { get; set; }

    public virtual ICollection<GameRoomPlayer> Players { get; set; } = new List<GameRoomPlayer>();

    public bool IsFull() => CurrentPlayers >= MaxPlayers;

    public bool IsHost(Guid userId) => HostId == userId;

    public void AddPlayer(User user)
    {
        if (IsFull())
            throw new InvalidOperationException("Room is full");

        if (Players.Any(p => p.UserId == user.UserId))
            throw new InvalidOperationException("Player already in room");

        Players.Add(new GameRoomPlayer { UserId = user.UserId, GameRoomId = RoomId });
        CurrentPlayers++;
    }

}
