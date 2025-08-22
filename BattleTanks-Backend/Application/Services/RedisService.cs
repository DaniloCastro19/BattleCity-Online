using System.Text.Json;
using StackExchange.Redis;

public class RedisService : IRedisService
{
    private readonly IDatabase _redis;
    private readonly IConnectionMultiplexer _redisMultiplexer;
    public RedisService(IConnectionMultiplexer redisMultiplexer)
    {
        _redisMultiplexer = redisMultiplexer;
        _redis = redisMultiplexer.GetDatabase();
        Console.WriteLine($"Redis connected: {_redisMultiplexer.IsConnected}");
    }

    public async Task<IEnumerable<PlayerState>> GetAllPlayersAsync()
    {
        var server = _redisMultiplexer.GetServer(_redisMultiplexer.GetEndPoints().First());
        var keys = server.Keys(pattern: "player:*").ToArray();

        var players = new List<PlayerState>();
        foreach (var key in keys)
        {
            var playerData = await _redis.StringGetAsync(key);
            if (!playerData.IsNullOrEmpty)
            {
                players.Add(JsonSerializer.Deserialize<PlayerState>(playerData));
            }
        }

        return players;
    }

    public async Task<PlayerState> GetPlayerStateAsync(string sessionId)
    {
        var playerData = await _redis.StringGetAsync($"player:{sessionId}");
        if (playerData.IsNullOrEmpty) return null;
        
        return JsonSerializer.Deserialize<PlayerState>(playerData);
    }

    public async Task<bool> RemovePlayerStateAsync(string sessionId)
    {
        return await _redis.KeyDeleteAsync($"player:{sessionId}");
    }

    public async Task<bool> RemoveSessionAsync(string token)
    {
        return await _redis.KeyDeleteAsync($"session:{token}");
    }

    public async Task<bool> StorePlayerStateAsync(PlayerState player)
    {

        var serializedPlayer = JsonSerializer.Serialize(player);
        Console.WriteLine($"serialized player: {serializedPlayer}");

        return await _redis.StringSetAsync($"player:{player.SessionId}", serializedPlayer);
    }

    public async Task<bool> StoreSessionAsync(string token, string userId, TimeSpan expiration)
    {
        return await _redis.StringSetAsync($"session:{token}", userId, expiration);
    }

    public async Task UpdatePlayerScoreAsync(string sessionId, int score)
    {
        await _redis.SortedSetAddAsync("ranking", sessionId, score);
    }

    public async Task<bool> ValidateSessionAsync(string token)
    {
        return await _redis.KeyExistsAsync($"session:{token}");
    }
}