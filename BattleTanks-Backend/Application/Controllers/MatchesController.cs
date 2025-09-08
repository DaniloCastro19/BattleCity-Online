using System.Security.Claims;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/matches")]
public class MatchesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IRedisService _redisService;
    private readonly IHubContext<RoomHub> _roomHubContext;
    private readonly IHubContext<GameHub> _gameHubContext;

    public MatchesController(
        AppDbContext context,
        IHubContext<RoomHub> roomHubContext,
        IHubContext<GameHub> gameHubContext,
        IRedisService redisService
        )
    {
        _context = context;
        _roomHubContext = roomHubContext;
        _gameHubContext = gameHubContext;
        _redisService = redisService;

    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpPost("{roomId}/start")]
    public async Task<IActionResult> StartMatch(Guid roomId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var room = await _context.GameRooms
        .Include(room => room.Players)
        .ThenInclude(player => player.User)
        .FirstOrDefaultAsync(r => r.RoomId == roomId);

        if (room == null) return NotFound("Room not found");

        if (room.HostId.ToString() != userId) return Forbid();

        var match = new GameMatch
        {
            MatchId = Guid.NewGuid(),
            RoomId = roomId,
            StartTime = DateTime.UtcNow,
            Status = MatchStatus.Active
        };


        foreach (var roomPlayer in room.Players)
        {
            match.Players.Add(new MatchPlayer
            {
                UserId = roomPlayer.UserId,
                Score = 0,
            });
        }

        _context.GameMatches.Add(match);
        room.Status = RoomStatus.Started;
        room.GameStartedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        await _roomHubContext.Clients.Group(roomId.ToString()).SendAsync("MatchStarted", match.MatchId);
        return Ok(new { MatchId = match.MatchId });
    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpGet("{matchId}")]
    public async Task<IActionResult> GetMatchDetails(Guid matchId)
    {
        var match = await _context.GameMatches
            .Include(match => match.Players)
            .ThenInclude(player => player.User)
            .Include(match => match.GameRoom)
            .AsNoTracking()
            .FirstOrDefaultAsync(match => match.MatchId == matchId);

        if (match == null) return NotFound("Match not found");

        var livePlayerStates = await _redisService.GetPlayersByMatchId(matchId);

        var response = new
        {
            Match = match,
            LivePlayerStates = livePlayerStates
        };

        return Ok(response);

    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpPost("{matchId}/end")]
    public async Task<IActionResult> EndMatch(Guid matchId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();
        var match = await _context.GameMatches
            .Include(match => match.Players)
            .ThenInclude(player => player.User)
            .Include(match => match.GameRoom)
            .FirstOrDefaultAsync(match => match.MatchId == matchId);
        if (match == null) return NotFound("Match not found");

        if (match.GameRoom.HostId.ToString() != userId) return Forbid();

        var finalPlayerStates = await _redisService.GetPlayersByMatchId(matchId);

        match.EndTime = DateTime.UtcNow;
        match.Status = MatchStatus.Completed;

        await _context.SaveChangesAsync();

        await _gameHubContext.Clients.Group(matchId.ToString()).SendAsync("MatchEnded", matchId);
        await _roomHubContext.Clients.Group(match.RoomId.ToString()).SendAsync("MatchEnded", matchId);

        await _redisService.RemovePlayerByMatchId(matchId);

        return Ok(new
        {
            Message = "Match ended succesfully",
            MatchId = matchId
        });
    }

}