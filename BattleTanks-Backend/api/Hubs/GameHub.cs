using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;

public class GameHub : Hub
{
    public static readonly ConcurrentDictionary<string, PlayerState> _players = new ConcurrentDictionary<string, PlayerState>();
    private const string GameRoom = "BattleCityRoomMark1"; //TODO: Should be customized 

    public override async Task OnConnectedAsync()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, GameRoom);
        await base.OnConnectedAsync();
    }
    public override async Task OnDisconnectedAsync(Exception? ex)
    {
        var player = _players.Values.FirstOrDefault(p => p.ConnectionId == Context.ConnectionId);
        if (player != null)
        {
            _players.TryRemove(player.SessionId, out _);
        }
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, GameRoom);
        await base.OnDisconnectedAsync(ex);
    }
    public async Task RegisterPlayer(PlayerState playerState)
    {
        playerState.ConnectionId = Context.ConnectionId;
        if (_players.TryAdd(playerState.SessionId, playerState))
        {
            await Clients.Group(GameRoom).SendAsync("PlayerRegistered", playerState);
            await Clients.Caller.SendAsync("CurrentPlayers", _players.Values);
        }
    }

    public async Task UpdatePlayerState (PlayerState playerState)
    {
        if (_players.TryGetValue(playerState.SessionId, out var existingPlayer))
        {
            existingPlayer.Health = playerState.Health;
            existingPlayer.Position = playerState.Position;
            existingPlayer.Direction = playerState.Direction;
            existingPlayer.Score = playerState.Score;
            existingPlayer.Ammo = playerState.Ammo;
            existingPlayer.Status = playerState.Status;
            await Clients.OthersInGroup(GameRoom).SendAsync("PlayerStateUpdated", existingPlayer);
        }
    }
    
    public async Task PlayerShot(string sessionId, BulletData bullet)
    {
        if (_players.TryGetValue(sessionId, out var player))
        {
            if (player.Ammo > 0)
            {
                await Clients.Group(GameRoom).SendAsync("BulletFired", sessionId, bullet);
            }
        }
    }

    public async Task ReportCollision(string shooterSessionId, string targetSessionId)
    {
        if (_players.TryGetValue(targetSessionId, out var targetPlayer))
        {
            // Apply damage
            targetPlayer.Health = Math.Max(0, targetPlayer.Health - 25);
            targetPlayer.Status = targetPlayer.Health <= 0 ? "dead" : targetPlayer.Health < 50 ? "injured" : "alive";

            // Update shooter points
            if (_players.TryGetValue(shooterSessionId, out var shooter))
            {
                shooter.Score += 100;
                await Clients.Group(GameRoom).SendAsync("PlayerStateUpdated", shooter);
            }
            await Clients.Group(GameRoom).SendAsync("PlayerStateUpdate", targetPlayer);
        }
        await Clients.Group(GameRoom).SendAsync("CollisionOccurred", shooterSessionId, targetSessionId);
    }

    public async Task SendChatMessage(string name, string message)
    {
        await Clients.All.SendAsync("ChatMessageReceived", name, message);
    }
}

