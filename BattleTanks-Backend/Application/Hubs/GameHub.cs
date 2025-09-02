using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;

public class GameHub : Hub
{
    private const string GameRoom = "BattleCityRoomMark1";
    private readonly IRedisService _redisService;
    private readonly AppDbContext _context;

    public GameHub(IRedisService redisService, AppDbContext context)
    {
        _redisService = redisService;
        _context = context;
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

        playerState.ConnectionId = Context.ConnectionId;
        if (await _redisService.StorePlayerStateAsync(playerState))
        {
            await Clients.Group(GameRoom).SendAsync("PlayerRegistered", playerState);
            var allPlayers = await _redisService.GetAllPlayersAsync();
            await Clients.Caller.SendAsync("CurrentPlayers", allPlayers);
        }
    }

    public async Task UpdatePlayerState(PlayerState playerState)
    {
        var existingPlayer = await _redisService.GetPlayerStateAsync(playerState.SessionId);
        if (existingPlayer != null)
        {
            existingPlayer.Hearts = playerState.Hearts;
            existingPlayer.Position = playerState.Position;
            existingPlayer.Direction = playerState.Direction;
            existingPlayer.Score = playerState.Score;
            existingPlayer.Ammo = playerState.Ammo;
            existingPlayer.Status = playerState.Status;
            await _redisService.StorePlayerStateAsync(existingPlayer);
            await Clients.OthersInGroup(GameRoom).SendAsync("PlayerStateUpdated", existingPlayer);
        }
    }

    public async Task PlayerShoot(string sessionId, BulletData bullet)
    {
        var player = await _redisService.GetPlayerStateAsync(sessionId);
        if (player != null && player.Ammo > 0)
        {
            await Clients.Group(GameRoom).SendAsync("BulletFired", sessionId, bullet);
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
                await _redisService.StorePlayerStateAsync(shooter);
                await _redisService.UpdatePlayerScoreAsync(shooterSessionId, shooter.Score.Value);
                await Clients.Group(GameRoom).SendAsync("PlayerStateUpdated", shooter);
            }
            await _redisService.StorePlayerStateAsync(targetPlayer);
            await Clients.Group(GameRoom).SendAsync("PlayerStateUpdate", targetPlayer);
        }
        await Clients.Group(GameRoom).SendAsync("CollisionOccurred", shooterSessionId, targetSessionId);
    }

}

