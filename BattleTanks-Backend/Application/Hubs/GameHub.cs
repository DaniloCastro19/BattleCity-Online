using System.Collections.Concurrent;
using System.Formats.Asn1;
using System.Security.Claims;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

public class GameHub : Hub
{
    private readonly IRedisService _redisService;
    private readonly AppDbContext _context;
    private readonly IObstacleService _obstacleService;

    private static readonly ConcurrentDictionary<Guid, List<Obstacle>> _matchObstacles = new();
    private static readonly ConcurrentDictionary<Guid, HashSet<int>> _destroyedObstacles = new();

    public GameHub(IRedisService redisService, AppDbContext context, IObstacleService obstacleService)
    {
        _redisService = redisService;
        _context = context;
        _obstacleService = obstacleService;
    }

    public override async Task OnConnectedAsync()
    {
        await base.OnConnectedAsync();
    }
    public override async Task OnDisconnectedAsync(Exception? ex)
    {
        try
        {
            var player = await _redisService.GetPlayerStateAsync(Context.ConnectionId);

            if (player != null && !string.IsNullOrEmpty(player.MatchId))
            {
                await _redisService.RemovePlayerStateAsync(Context.ConnectionId);

                await Clients.Group(player.MatchId)
                    .SendAsync("PlayerDisconnected", Context.ConnectionId);
                Console.WriteLine($"Player {player.UserId} disconnected from match");
            }
        } catch (Exception exception)
        {
            Console.WriteLine("Error in OnDisconnected from match", exception.Message);
        }

    }

    public async Task RegisterPlayer(PlayerState playerState)
    {
        if (playerState == null)
        {
            throw new ArgumentNullException(nameof(playerState));
        }
        playerState.ConnectionId = Context.ConnectionId;
        if (await _redisService.StorePlayerStateAsync(playerState))
        {
            await Clients.Group(playerState.MatchId.ToString()).SendAsync("PlayerRegistered", playerState);
            var matchUUID = Guid.Parse(playerState.MatchId);
            var matchPlayers = await _redisService.GetPlayersByMatchId(matchUUID);
            await Clients.Caller.SendAsync("CurrentPlayers", matchPlayers);
        }
    }

    private async Task<List<Obstacle>> GetMatchObstacles(Guid matchId)
    {
        if (_matchObstacles.TryGetValue(matchId, out var obstacles))
        {
            if (_destroyedObstacles.TryGetValue(matchId, out var destroyedIndices))
            {
                return obstacles.Where((obs, index) => !destroyedIndices.Contains(index)).ToList();
            }
            return obstacles;
        }
        
        obstacles = _obstacleService.GenerateObstacles(matchId);
        _matchObstacles[matchId] = obstacles;
        _destroyedObstacles[matchId] = new HashSet<int>();
        return obstacles;
    }

    public async Task JoinMatch(string matchId, string sessionId)
    {
        var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null) return;
        try
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, matchId);

            await CreateOrUpdatePlayerState(matchId, userId, sessionId);

            var currentPlayers = await GetCurrentMatchPlayers(matchId);
            await Clients.Caller.SendAsync("GameStateReceived", currentPlayers);
            if (Guid.TryParse(matchId, out var matchGuid))
            {
                var obstacles = await GetMatchObstacles(matchGuid);
                await Clients.Caller.SendAsync("ReceiveObstacles", obstacles);
                Console.WriteLine($"Sent {obstacles.Count} obstacles to player {sessionId}");
            }

            // Get new player info
            var newPlayer = currentPlayers.FirstOrDefault(p => p.SessionId == sessionId);
            if (newPlayer != null)
            {
                // Notify others players about the new one
                await Clients.GroupExcept(matchId, Context.ConnectionId)
                    .SendAsync("PlayerConnected", newPlayer);
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error in JoinMatch: {ex.Message}");
        }
    }


    public async Task RequestObstacles(string matchId)
    {
        try
        {
            if (Guid.TryParse(matchId, out var matchGuid))
            {
                var obstacles = await GetMatchObstacles(matchGuid);
                await Clients.Caller.SendAsync("ReceiveObstacles", obstacles);
                Console.WriteLine($"Sent {obstacles.Count} obstacles for match {matchId}");
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error requesting match obstacles: {ex.Message}");
        }
    }

    public async Task RequestGameState(string matchId)
    {
        var players = await GetCurrentMatchPlayers(matchId);
        await Clients.Caller.SendAsync("GameStateReceived", players);
        if (Guid.TryParse(matchId, out var matchGuid))
        {
            var obstacles = await GetMatchObstacles(matchGuid);
            await Clients.Caller.SendAsync("ReceiveObstacles", obstacles);
        }
    }
    



    private async Task<List<PlayerState>> GetCurrentMatchPlayers(string matchId)
    {
        try
        {
            if (!Guid.TryParse(matchId, out var matchGuid))
            {
                Console.WriteLine($"Invalid matchId format: {matchId}");
                return new List<PlayerState>();
            }

            var redisPlayers = await _redisService.GetPlayersByMatchId(matchGuid);

            if (redisPlayers != null && redisPlayers.Any())
            {
                return redisPlayers.ToList();
            }

            // If there are no data on Redis, create from database
            var match = await _context.GameMatches
                .Include(m => m.Players)
                .ThenInclude(mp => mp.User)
                .FirstOrDefaultAsync(m => m.MatchId == matchGuid);

            if (match == null)
            {
                Console.WriteLine($"Match not found: {matchId}");
                return new List<PlayerState>();
            }

            // Create initial states for players who are on match but no on redis
            var initialPlayers = match.Players.Select(mp => new PlayerState
            {
                SessionId = Guid.NewGuid().ToString(), // Temporal, until is connected
                UserId = mp.UserId.ToString(),
                MatchId = matchId,
                ConnectionId = "",
                Position = new Position { X = 400, Y = 300 },
                Direction = "up",
                Hearts = 5,
                Score = mp.Score,
                Ammo = 20,
                Status = "Alive",
                JoinedAt = DateTime.UtcNow,
                LastUpdated = DateTime.UtcNow
            }).ToList();

            return initialPlayers;
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error getting current match players: {ex.Message}");
            return new List<PlayerState>();
        }
    }

    private async Task CreateOrUpdatePlayerState(string matchId, string userId, string sessionId)
    {
        try
        {
            if (!Guid.TryParse(matchId, out var matchGuid))
            {
                Console.WriteLine($"Invalid matchId format: {matchId}");
                return;
            }

            var match = await _context.GameMatches
                .Include(m => m.Players)
                .ThenInclude(mp => mp.User)
                .FirstOrDefaultAsync(m => m.MatchId == matchGuid);

            if (match == null)
            {
                Console.WriteLine($"Match not found: {matchId}");
                return;
            }

            var matchPlayer = match.Players.FirstOrDefault(p => p.UserId.ToString() == userId);
            if (matchPlayer == null)
            {
                Console.WriteLine($"User {userId} not found in match {matchId}");
                return;
            }

            var existingState = await _redisService.GetPlayerStateAsync(sessionId);
            
            PlayerState playerState;
            
            if (existingState != null)
            {
                existingState.ConnectionId = Context.ConnectionId;
                existingState.LastUpdated = DateTime.UtcNow;
                playerState = existingState;
            }
            else
            {
                playerState = new PlayerState
                {
                    SessionId = sessionId,
                    UserId = userId,
                    MatchId = matchId,
                    ConnectionId = Context.ConnectionId,
                    Position = new Position { X = 400, Y = 300 }, 
                    Direction = "up",
                    Hearts = 5,
                    Score = matchPlayer.Score,
                    Ammo = 20,
                    Status = "Alive",
                    JoinedAt = DateTime.UtcNow,
                    LastUpdated = DateTime.UtcNow
                };
            }

            await _redisService.StorePlayerStateAsync(playerState);
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error creating/updating player state: {ex.Message}");
        }

    }


    public async Task ReportObstacleDestroyed(string matchId, int obstacleIndex, string sessionId)
        {
        try
        {
            if (Guid.TryParse(matchId, out var matchGuid))
            {
                if (_destroyedObstacles.TryGetValue(matchGuid, out var destroyedIndices))
                {
                    destroyedIndices.Add(obstacleIndex);
                }

                await Clients.Group(matchId)
                    .SendAsync("ObstacleDestroyed", new { matchId, obstacleIndex, sessionId });
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error reporting obstacle destroyed: {ex.Message}");
        }
        }

    public async Task UpdatePlayerState(PlayerStateUpdate update)
    {
        try
        {
            var success = await _redisService.UpdatePlayerStateAsync(update.SessionId, update);
            if (success)
            {
                var updatedPlayer = await _redisService.GetPlayerStateAsync(update.SessionId);
                if (updatedPlayer != null && !string.IsNullOrEmpty(updatedPlayer.MatchId))
                {
                    await Clients.GroupExcept(updatedPlayer.MatchId, Context.ConnectionId)
                        .SendAsync("PlayerStateUpdated", updatedPlayer);
                }
            }
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Error updating player state: {ex.Message}");
        }
    }

    public async Task PlayerShoot(string sessionId, BulletData bullet)
    {
        try
        {
            var player = await _redisService.GetPlayerStateAsync(sessionId);
            if (player != null && !string.IsNullOrEmpty(player.MatchId))
            {
                await Clients.GroupExcept(player.MatchId, Context.ConnectionId)
                    .SendAsync("BulletFired", new {sessionId, bullet});
            }
        } catch (Exception ex)
        {
            Console.WriteLine("Error in player shoot", ex.Message);
        }
    }

    public async Task ReportCollision(string shooterId, string targetId)
    {
        try
        {
            var shooter = await _redisService.GetPlayerStateAsync(shooterId);
            var target = await _redisService.GetPlayerStateAsync(targetId);

            if (shooter != null && target != null && !string.IsNullOrEmpty(shooter.MatchId))
            {
                await Clients.Group(shooter.MatchId)
                    .SendAsync("CollisionOccurred", new { shooterId, targetId });
            }
        } catch (Exception ex)
        {
            Console.WriteLine("Error reportin collision: ", ex.Message);
        }
    }


}
