using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

[Keyless]
public class GameRoomPlayer
{
    [ForeignKey("User")]
    public Guid UserId { get; set; }
    public virtual User User { get; set; } = null!;

    [ForeignKey("GameRoom")]
    public Guid GameRoomId { get; set; }
    public virtual GameRoom GameRoom { get; set; } = null!;

    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
}
