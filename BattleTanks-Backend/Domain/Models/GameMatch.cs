using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

[Index(nameof(RoomId))]
[Index(nameof(Status))]
[Index(nameof(StartTime))]


public class GameMatch
{
    [Key]
    public Guid MatchId { get; set; }

    [ForeignKey("GameRoom")]
    public Guid RoomId;
    public virtual GameRoom GameRoom { get; set; }

    public DateTime StartTime { get; set; }
    public DateTime? EndTime { get; set; }

    [Column(TypeName = "varchar(24)")]
    public MatchStatus Status { get; set; }

    public virtual ICollection<MatchPlayer> Players { get; set; } = new List<MatchPlayer>();
}

public class MatchPlayer
{
    [Key]
    public Guid MatchPlayerId { get; set; }

    [ForeignKey("GameMatch")]
    public Guid MatchId { get; set; }
    public virtual GameMatch GameMatch { get; set; }

    [ForeignKey("User")]
    public Guid UserId { get; set; }
    public virtual User User { get; set; }

    public int Score { get; set; }

}

public enum MatchStatus
{
    Active,
    Completed,
}