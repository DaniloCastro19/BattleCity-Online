public record CreateRoomDTO(string name, int maxPlayers);

public record RoomsResponseDTO(
    Guid roomId,
    string name,
    Guid hostId,
    int maxPlayers,
    int currentPlayers,
    RoomStatus status
);
