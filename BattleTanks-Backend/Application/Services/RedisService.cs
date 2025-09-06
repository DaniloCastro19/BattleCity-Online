using System.Text.Json;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using StackExchange.Redis;

public class RedisService : IRedisService
{
    private readonly IDatabase _redis;
    private readonly IConnectionMultiplexer _redisMultiplexer;
    private const string PLAYER_KEY_PREFIX = "player:";
    private const string MATCH_PLAYERS_KEY_PREFIX = "match:";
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
                var player = JsonSerializer.Deserialize<PlayerState>(playerData);
                if (player != null) players.Add(player);
            }
        }

        return players;
    }

    public async Task<IEnumerable<PlayerState>> GetPlayersByMatchId(Guid matchId)
    {
        try
        {
            var matchKey = $"{MATCH_PLAYERS_KEY_PREFIX}{matchId}";
            var sessionIds = await _redis.SetMembersAsync(matchKey);
            var players = new List<PlayerState>();

            foreach (var sessionId in sessionIds)
            {
                var playerKey = $"{PLAYER_KEY_PREFIX}{sessionId}";
                var playerData = await _redis.StringGetAsync(playerKey);
                
                if (playerData.HasValue)
                {
                    var player = JsonSerializer.Deserialize<PlayerState>(playerData);
                    if (player != null)
                    {
                        players.Add(player);
                    }
                }
            }
            return players;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error getting players by match ID: {ex.Message}");
            return new List<PlayerState>();
        }
    }

    public async Task<bool> RemovePlayerByMatchId(Guid matchId)
    {
        try
        {
            var matchKey = $"{MATCH_PLAYERS_KEY_PREFIX}{matchId}";
            var sessionIds = await _redis.SetMembersAsync(matchKey);
            var success = true;

            foreach (var sessionId in sessionIds)
            {
                var playerKey = $"{PLAYER_KEY_PREFIX}{sessionId}";
                if (!await _redis.KeyDeleteAsync(playerKey))
                {
                    success = false;
                }
            }

            await _redis.KeyDeleteAsync(matchKey);
            return success;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error removing players by match ID: {ex.Message}");
            return false;
        }
    }

    public async Task<PlayerState> GetPlayerStateAsync(string sessionId)
    {
        try
        {
            var playerData = await _redis.StringGetAsync($"player:{sessionId}");
            if (playerData.IsNullOrEmpty) return null;

            return JsonSerializer.Deserialize<PlayerState>(playerData);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error getting player state: {ex.Message}");
            return null;
        }
    }

    public async Task<bool> RemovePlayerStateAsync(string sessionId)
    {
        try
        {
            var player = await GetPlayerStateAsync(sessionId);
            if (player != null && !string.IsNullOrEmpty(player.MatchId))
            {
                var matchKey = $"{MATCH_PLAYERS_KEY_PREFIX}{player.MatchId}";
                await _redis.SetRemoveAsync(matchKey, sessionId);
            }
            return await _redis.KeyDeleteAsync($"player:{sessionId}");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error removing player state: {ex.Message}");
            return false;
        }
    }

    public async Task<bool> StorePlayerStateAsync(PlayerState player)
    {
        try
        {
            player.LastUpdated = DateTime.UtcNow;
            var serializedPlayer = JsonSerializer.Serialize(player);
            Console.WriteLine($"Storing player: {serializedPlayer}");

            var playerKey = $"{PLAYER_KEY_PREFIX}{player.SessionId}";
            var stored = await _redis.StringSetAsync(playerKey, serializedPlayer);

            if (!string.IsNullOrEmpty(player.MatchId))
            {
                var matchKey = $"{MATCH_PLAYERS_KEY_PREFIX}{player.MatchId}";
                await _redis.SetAddAsync(matchKey, player.SessionId);
                await _redis.KeyExpireAsync(matchKey, TimeSpan.FromMinutes(30));
            }
            return stored;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error storing player state: {ex.Message}");
            return false;
        }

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

    public async Task<bool> PlayerExistsInMatch(Guid matchId, string sessionId)
    {
        try
        {
            var matchKey = $"{MATCH_PLAYERS_KEY_PREFIX}{matchId}";
            return await _redis.SetContainsAsync(matchKey, sessionId);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error checking if player exist in match: {ex.Message}");
            return false;
        }
    }

    public async Task<bool> UpdatePlayerStateAsync(string sessionId, PlayerStateUpdate update)
    {
        try
        {
            var existingPlayer = await GetPlayerStateAsync(sessionId);
            if (existingPlayer == null) return false;

            if (update.Position != null) existingPlayer.Position = update.Position;
            if (!string.IsNullOrEmpty(update.Direction)) existingPlayer.Direction = update.Direction;
            if (update.Hearts.HasValue) existingPlayer.Hearts = update.Hearts.Value;
            if (update.Score.HasValue) existingPlayer.Score = update.Score.Value;
            if (update.Ammo.HasValue) existingPlayer.Ammo = update.Ammo.Value;
            if (!string.IsNullOrEmpty(update.Status)) existingPlayer.Status = update.Status;
            
            existingPlayer.LastUpdated = DateTime.UtcNow;

            return await StorePlayerStateAsync(existingPlayer);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error updating player state: {ex.Message}");
            return false;
        }
    }
}
