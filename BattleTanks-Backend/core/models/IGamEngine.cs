public interface IGameEngine
{
    bool RegisterPlayer(PlayerState playerState);
    void RemovePlayer(string connectionId);
    PlayerState UpdatePlayerState(PlayerStateUpdate playerState);
    PlayerState GetPlayer(string sessionId);
    IEnumerable<PlayerState> GetAllPlayers();
    bool ValidatePlayerOwnership(string connectionId, string sessionId);
    CollisionResult HandleCollision(string shooterSessionId, string shooterTargetSessionId);
    void ResultGameState();
}
