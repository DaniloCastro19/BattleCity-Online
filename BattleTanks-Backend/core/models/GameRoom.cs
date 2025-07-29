

public class GameRoom
{
    public Guid RoomId { get; set; }
    public required string Name { get; set; }
    public required Guid HostId { get; set; }
    public required int MaxPlayers { get; set; } = 4;
    public required int CurrentPlayers { get; set; } = 1;
    public required RoomStatus Status { get; set; } =  RoomStatus.Waiting;

}

public enum RoomStatus
{
    Waiting, // Waiting for players to join (not started yet)
    Started, // Match in progress
}
