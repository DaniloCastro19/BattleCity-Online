public class Position
{
    public int X { get; set; }
    public int Y { get; set; }
}

public class BulletData
{
    public Position Position { get; set; }
    public string Direction { get; set; }
    public int Speed { get; set; } = 10;

}

public class PlayerState
{
    public PlayerState() { }
    public string SessionId { get; set; }
    public string UserId { get; set; }
    public string MatchId { get; set; }
    public string ConnectionId { get; set; }
    public int? Hearts { get; set; }
    public Position Position { get; set; }
    public string Direction { get; set; }
    public int? Score { get; set; }
    public int? Ammo { get; set; }
    public string Status { get; set; } = "alive";
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public DateTime LastUpdated { get; set; } = DateTime.UtcNow;
}


public class PlayerStateUpdate
{
    public string SessionId { get; set; }
    public Position Position { get; set; }
    public string Direction { get; set; }
    public int? Hearts { get; set; }
    public int? Score { get; set; }
    public int? Ammo { get; set; }
    public string Status { get; set; }
}

public class CollisionResult
{
    public PlayerState Shooter { get; set; }
    public PlayerState Target { get; set; }
}
