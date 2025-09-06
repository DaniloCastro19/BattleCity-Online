using System.Collections.Concurrent;
using System.Formats.Asn1;
using Microsoft.AspNetCore.SignalR;

public class GameHub : Hub
{
    private readonly IRedisService _redisService;
    private readonly AppDbContext _context;
    private readonly IObstacleService _obstacleService;

    private static readonly ConcurrentDictionary<Guid, List<Obstacle>> _matchObstacles = new();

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
        var playerStates = await _redisService.GetAllPlayersAsync();
        var player = playerStates.FirstOrDefault(player => player.ConnectionId == Context.ConnectionId);

        if (player != null)
        {
            await _redisService.RemovePlayerStateAsync(player.SessionId);
            await Clients.OthersInGroup(player.MatchId.ToString()).SendAsync("PlayerDisconnected", player.SessionId);
        }
        await base.OnDisconnectedAsync(ex);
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

    public async Task JoinMatch(Guid matchId, string sessionId)
    {
        var match = await _context.GameMatches.FindAsync(matchId);
        if (match == null || match.Status != MatchStatus.Active)
        {
            await Clients.Caller.SendAsync("Error", "Match not available");
            return;
        }

        await Groups.AddToGroupAsync(Context.ConnectionId, matchId.ToString());

        if (!_matchObstacles.TryGetValue(matchId, out var obstacles))
        {
            obstacles = _obstacleService.GenerateObstacles(matchId);
            _matchObstacles[matchId] = obstacles;
        }

        await Clients.Caller.SendAsync("ReceiveObstacles", obstacles);

        var playerState = await _redisService.GetPlayerStateAsync(sessionId);
        if (playerState != null)
        {
            playerState.ConnectionId = Context.ConnectionId;
            await _redisService.StorePlayerStateAsync(playerState);
        }

        await Clients.Caller.SendAsync("JoinedMatch", matchId);

        var matchPlayers = await _redisService.GetPlayersByMatchId(matchId);
        await Clients.Caller.SendAsync("CurrentPlayers", matchPlayers);
    }

    public async Task<List<Obstacle>> GetMatchObstacles(Guid matchId)
    {
        if (_matchObstacles.TryGetValue(matchId, out var obstacles))
        {
            return obstacles;
        }
        
        // If there are no obstacles, generate them
        obstacles = _obstacleService.GenerateObstacles(matchId);
        _matchObstacles[matchId] = obstacles;
        return obstacles;
    }

    public async Task ReportObstacleDestroyed(Guid matchId, int obstacleIndex, string sessionId)
        {
            if (_matchObstacles.TryGetValue(matchId, out var obstacles) && obstacleIndex < obstacles.Count)
            {
                obstacles.RemoveAt(obstacleIndex);
                
                await Clients.Group(matchId.ToString()).SendAsync("ObstacleDestroyed", obstacleIndex);
                
                var player = await _redisService.GetPlayerStateAsync(sessionId);
                if (player != null)
                {
                    player.Score += 50;
                    await _redisService.StorePlayerStateAsync(player);
                    await Clients.Group(matchId.ToString()).SendAsync("PlayerStateUpdated", player);
                }
            }
        }

    public async Task UpdatePlayerState(PlayerStateUpdate update)
    {
        var existingPlayer = await _redisService.GetPlayerStateAsync(update.SessionId);
        if (existingPlayer != null)
        {
            existingPlayer.Hearts = update.Hearts;
            existingPlayer.Position = update.Position;
            existingPlayer.Direction = update.Direction;
            existingPlayer.Score = update.Score;
            existingPlayer.Ammo = update.Ammo;
            existingPlayer.Status = update.Status;
            existingPlayer.LastUpdated = DateTime.UtcNow;

            await _redisService.StorePlayerStateAsync(existingPlayer);
            await Clients.OthersInGroup(existingPlayer.MatchId.ToString()).SendAsync("PlayerStateUpdated", existingPlayer);
        }
    }

    public async Task PlayerShoot(string sessionId, BulletData bullet)
    {
        var player = await _redisService.GetPlayerStateAsync(sessionId);
        if (player != null && player.Ammo > 0)
        {
            await Clients.Group(player.MatchId.ToString()).SendAsync("BulletFired", sessionId, bullet);
        }
    }

    public async Task ReportCollision(string shooterSessionId, string targetSessionId)
    {
        var targetPlayer = await _redisService.GetPlayerStateAsync(targetSessionId);
        if (targetPlayer != null)
        {
            // Apply damage
            targetPlayer.Hearts = Math.Max(0, targetPlayer.Hearts!.Value - 1);
            targetPlayer.Status = targetPlayer.Hearts <= 0 ? "dead" : targetPlayer.Hearts < 4 ? "injured" : "alive";

            // Update shooter points
            var shooter = await _redisService.GetPlayerStateAsync(shooterSessionId);
            if (shooter != null)
            {
                shooter.Score += 100;
                shooter.LastUpdated = DateTime.UtcNow;
                await _redisService.StorePlayerStateAsync(shooter);
                await Clients.Group(shooter.MatchId.ToString()).SendAsync("PlayerStateUpdated", shooter);
            }
            await _redisService.StorePlayerStateAsync(targetPlayer);
            await Clients.Group(targetPlayer.MatchId.ToString()).SendAsync("PlayerStateUpdated", targetPlayer);
        }
        await Clients.Group(targetPlayer.MatchId.ToString()).SendAsync("CollisionOccurred", shooterSessionId, targetSessionId);
    }

    public async Task<List<PlayerState>> GetMatchPlayers(Guid matchId)
    {
        return (await _redisService.GetPlayersByMatchId(matchId)).ToList();
    }
}

