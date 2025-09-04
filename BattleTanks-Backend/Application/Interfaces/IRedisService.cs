public interface IRedisService
{
    Task<bool> StorePlayerStateAsync(PlayerState player);
    Task<PlayerState> GetPlayerStateAsync(string sessionId);
    Task<bool> RemovePlayerStateAsync(string sessionId);
    Task<IEnumerable<PlayerState>> GetPlayersByMatchId(Guid matchId);
    Task<bool> RemovePlayerByMatchId(Guid matchId);
    Task<IEnumerable<PlayerState>> GetAllPlayersAsync();
    Task UpdatePlayerScoreAsync(string sessionId, int score);
    Task<bool> StoreSessionAsync(string token, string userId, TimeSpan expiration);
    Task<bool> ValidateSessionAsync(string token);
    Task<bool> RemoveSessionAsync(string token);
    Task<int> InvalidateAllUserSessions(string userId);
}
