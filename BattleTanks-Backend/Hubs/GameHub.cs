using System.Collections.Concurrent;
using Microsoft.AspNetCore.SignalR;

public class GameHub : Hub
{
    public static readonly ConcurrentDictionary<string, string> _connections = new();

    public override async Task OnConnectedAsync()
    {
        _connections[Context.ConnectionId] = null;
        await Clients.Caller.SendAsync("Connected", Context.ConnectionId);
        await base.OnConnectedAsync();
    }
    public override async Task OnDisconnectedAsync(Exception? ex)
    {
        _connections.TryRemove(Context.ConnectionId, out var name);
        await BroadCastPlayers();
        await base.OnDisconnectedAsync(ex);
    }

    private Task BroadCastPlayers()
    {
        var players = _connections.Values.Where(n => !string.IsNullOrEmpty(n)).Distinct().ToList();
        return Clients.All.SendAsync("PlayersUpdated", players);
    }

    public async Task JoinGame(string name)
    {
        _connections[Context.ConnectionId] = name;
        await BroadCastPlayers();
    }
    

    public async Task PlayerMove(string name, int x, int y)
    {
        await Clients.Others.SendAsync("PlayerMoved", name, x, y);
    }
    public async Task SendChatMessage(string name, string message)
    {
        await Clients.Others.SendAsync("ChatMessageReceived", name, message);
    }
}

