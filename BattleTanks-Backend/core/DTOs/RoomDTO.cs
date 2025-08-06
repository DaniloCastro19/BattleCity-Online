public record CreateRoomDTO(string name, int maxPlayers);

public record RoomsResponseDTO(
    Guid roomId,
    string name,
    string hostName,
    int maxPlayers,
    int currentPlayers,
    RoomStatus status
);
