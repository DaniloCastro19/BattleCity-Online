public record CreateRoomDTO(string name, int maxPlayers);

public class RoomsResponseDTO
{
    public Guid RoomId { get; set; }
    public string Name { get; set; }
    public string HostName { get; set; }
    public int MaxPlayers { get; set; }
    public int CurrentPlayers { get; set; }
    public RoomStatus Status { get; set; }
    public RoomsResponseDTO(Guid roomId, string name, string hostName, int maxPlayers, int currentPlayers, RoomStatus status)
    {
        RoomId = roomId;
        Name = name;
        HostName = hostName;
        MaxPlayers = maxPlayers;
        CurrentPlayers = currentPlayers;
        Status = status;
    }
}

public class RoomDetailsDTO
{
    public Guid RoomId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string HostName { get; set; } = string.Empty;
    public Guid HostId { get; set; }
    public int MaxPlayers { get; set; }
    public int CurrentPlayers { get; set; }
    public RoomStatus Status { get; set; }
    public DateTime CreatedAt { get; set; }
    public List<PlayerInfoDTO> Players { get; set; } = new List<PlayerInfoDTO>();
}
