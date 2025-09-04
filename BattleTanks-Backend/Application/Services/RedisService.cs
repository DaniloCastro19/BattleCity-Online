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

    public async Task<IEnumerable<PlayerState>> GetPlayersByMatchId(Guid matchId)
    {
        var server = _redisMultiplexer.GetServer(_redisMultiplexer.GetEndPoints().First());

        var keys = server.Keys(pattern: "player:*").ToArray();

        var players = new List<PlayerState>();

        foreach (var key in keys)
        {
            var playerData = await _redis.StringGetAsync(key);
            if (!playerData.IsNullOrEmpty)
            {
                var player = JsonSerializer.Deserialize<PlayerState>(playerData);
                var matchIdToString = matchId.ToString();
                if (player?.MatchId == matchIdToString)
                {
                    players.Add(player);
                }
            }
        }
        return players;
    }

    public async Task<bool> RemovePlayerByMatchId(Guid matchId)
    {

        var players = await GetPlayersByMatchId(matchId);
        var success = true;

        foreach (var player in players)
        {
            if (!await _redis.KeyDeleteAsync($"player:{player.SessionId}"))
            {
                success = false;
            }
        }
        return success;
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

    public async Task<bool> StorePlayerStateAsync(PlayerState player)
    {

        var serializedPlayer = JsonSerializer.Serialize(player);
        Console.WriteLine($"serialized player: {serializedPlayer}");

        return await _redis.StringSetAsync($"player:{player.SessionId}", serializedPlayer);
    }

    public async Task<bool> StoreSessionAsync(string token, string userId, TimeSpan expiration)
    {
        var stored = await _redis.StringSetAsync($"session:{token}", userId, expiration);

        await _redis.SetAddAsync($"user_sessions:{userId}", token);
        await _redis.KeyExpireAsync($"user_sessions:{userId}", expiration);

        return stored;

    }

    public async Task UpdatePlayerScoreAsync(string sessionId, int score)
    {
        await _redis.SortedSetAddAsync("ranking", sessionId, score);
    }

    public async Task<bool> ValidateSessionAsync(string token)
    {
        return await _redis.KeyExistsAsync($"session:{token}");
    }

    public async Task<bool> RemoveSessionAsync(string token)
    {
        var userId = await _redis.StringGetAsync($"session:{token}");
        if (!userId.IsNullOrEmpty)
        {
            await _redis.SetRemoveAsync($"user_sessions:{userId}", token);
        }

        return await _redis.KeyDeleteAsync($"session:{token}");
    }

    public async Task<int> InvalidateAllUserSessions(string userId)
    {
        var tokens = await _redis.SetMembersAsync($"user_sessions:{userId}");
        var deletedCount = 0;

        foreach (var token in tokens)
        {
            if (await _redis.KeyDeleteAsync($"session:{token}"))
            {
                deletedCount++;
            }
        }

        await _redis.KeyDeleteAsync($"user_sessions:{userId}");

        return deletedCount;
    }


}
