
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Collections.Concurrent;

public class RoomHub : Hub
{
    private readonly IRedisService _redisService;
    private readonly AppDbContext _context;
    public static readonly ConcurrentDictionary<string, string> _userRooms = new ConcurrentDictionary<string, string>();

    public RoomHub(IRedisService redisService, AppDbContext context)
    {
        _redisService = redisService;
        _context = context;
    }

    public async Task JoinRoom(string roomId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, roomId);
        _userRooms[Context.ConnectionId] = roomId;

        await Clients.OthersInGroup(roomId).SendAsync("PlayerJoined", Context.ConnectionId);
    }

    public async Task LeaveRoom(string roomId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, roomId);
        _userRooms.TryRemove(Context.ConnectionId, out _);

        await Clients.OthersInGroup(roomId).SendAsync("PlayerLeft", Context.ConnectionId);
    }

    public async Task StartGame(string roomId)
    {
        var roomUUID = Guid.Parse(roomId);
        var room = await _context.GameRooms
        .Include(room => room.Players)
        .ThenInclude(player => player.User)
        .FirstOrDefaultAsync(room => room.RoomId == roomUUID);

        if (room == null) return;

        var match = new GameMatch
        {
            MatchId = Guid.NewGuid(),
            RoomId = room.RoomId,
            StartTime = DateTime.UtcNow,
            Status = MatchStatus.Active
        };

        _context.GameMatches.Add(match);
        await _context.SaveChangesAsync();

        // Delay to give a chance to users to redirect to Game
        await Task.Delay(1000);
        await Clients.Group(roomId).SendAsync("GameStarted", match.MatchId);

        await Clients.Group(roomId).SendAsync("RedirectToGame", match.MatchId);
    }

    public async Task<GameMatch> GetCurrentMatch(string roomId)
    {
        var roomUID = Guid.Parse(roomId);
        return await _context.GameMatches
            .Where(match => match.RoomId == roomUID && match.Status == MatchStatus.Active)
            .OrderByDescending(match => match.StartTime)
            .FirstOrDefaultAsync();
    }

    public override async Task OnDisconnectedAsync(Exception exception)
    {
        if (_userRooms.TryGetValue(Context.ConnectionId, out var roomId))
        {
            await Clients.OthersInGroup(roomId).SendAsync("PlayerLeft", Context.ConnectionId);
            _userRooms.TryRemove(Context.ConnectionId, out _);
        }
        await base.OnDisconnectedAsync(exception);
    }
}
