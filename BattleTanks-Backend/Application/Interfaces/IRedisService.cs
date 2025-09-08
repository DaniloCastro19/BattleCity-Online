public interface IRedisService
{
    Task<IEnumerable<PlayerState>> GetAllPlayersAsync();
    Task<IEnumerable<PlayerState>> GetPlayersByMatchId(Guid matchId);
    Task<PlayerState> GetPlayerStateAsync(string sessionId);
    Task<bool> StoreSessionAsync(string token, string userId, TimeSpan expiration);
    Task<bool> StorePlayerStateAsync(PlayerState player);
    Task<int> InvalidateAllUserSessions(string userId);
    Task UpdatePlayerScoreAsync(string sessionId, int score);
    Task<bool> RemovePlayerStateAsync(string sessionId);
    Task<bool> RemovePlayerByMatchId(Guid matchId);
    Task<bool> ValidateSessionAsync(string token);
    Task<bool> RemoveSessionAsync(string token);
    Task<bool> PlayerExistsInMatch(Guid matchId, string sessionId);
    Task<bool> UpdatePlayerStateAsync(string sessionId, PlayerStateUpdate update);

}
