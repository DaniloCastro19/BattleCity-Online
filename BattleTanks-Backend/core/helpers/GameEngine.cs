
using System.Collections.Concurrent;
using Microsoft.AspNetCore.DataProtection.XmlEncryption;

public class GameEngine : IGameEngine
{
    public readonly ConcurrentDictionary<string, PlayerState> _players = new();
    public readonly ConcurrentDictionary<string, string> _connectionToSessionMap = new();

    public IEnumerable<PlayerState> GetAllPlayers() => _players.Values;

    public PlayerState GetPlayer(string sessionId)
    {
        _players.TryGetValue(sessionId, out var player);
        return player;
    }

    public CollisionResult HandleCollision(string shooterSessionId, string shooterTargetSessionId)
    {
        var target = GetPlayer(shooterTargetSessionId);
        var shooter = GetPlayer(shooterSessionId);
        if (target == null || shooter == null) return null;

        target.Hearts = Math.Max(0, target.Hearts!.Value - 1);
        target.Status = target.Hearts <= 0 ? "dead" : target.Hearts < 4 ? "injured" : "alive";

        shooter.Score += 100;
        shooter.Ammo = Math.Max(0, shooter.Ammo!.Value - 1);

        return new CollisionResult
        {
            Shooter = shooter,
            Target = target
        };
    }

    public bool RegisterPlayer(PlayerState playerState)
    {
        if (string.IsNullOrEmpty(playerState.SessionId)) return false;
        if (_players.TryAdd(playerState.SessionId, playerState))
        {
            _connectionToSessionMap[playerState.ConnectionId] = playerState.SessionId;
            return true;
        }
        return false;
    }

    public void RemovePlayer(string connectionId)
    {
        if (_connectionToSessionMap.TryRemove(connectionId, out var sessionId))
        {
            _players.TryRemove(sessionId, out _);
        }
    }

    public void ResultGameState()
    {
        throw new NotImplementedException();
    }

    public PlayerState UpdatePlayerState(PlayerStateUpdate playerState)
    {
        if (_players.TryGetValue(playerState.SessionId, out var player))
        {
            player.Position = playerState.Position ?? player.Position;
            player.Direction = playerState.Direction;
            player.Hearts = playerState.Hearts ?? player.Hearts;
            player.Score = playerState.Score ?? player.Score;
            player.Ammo = playerState.Ammo ?? player.Ammo;
            player.Status = playerState.Status ?? player.Status;
            return player;
        }
        return null;
    }

    public bool ValidatePlayerOwnership(string connectionId, string sessionId)
    {

        if (_connectionToSessionMap.TryGetValue(connectionId, out var ownedSessionId))
        {
            return ownedSessionId == sessionId;
        }
        return false;
    }
}
