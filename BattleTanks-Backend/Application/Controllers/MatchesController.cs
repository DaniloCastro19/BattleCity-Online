using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/rooms")]
public class MatchesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IHubContext<RoomHub> _roomHubContext;

    public MatchesController(AppDbContext context, IHubContext<RoomHub> roomHubContext)
    {
        _context = context;
        _roomHubContext = roomHubContext;
    }

// TODO

    // [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    // [HttpPost("{roomId}/start")]
    // public async Task<IActionResult> StartMatch(Guid roomId)
    // {
    //     var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
    //     if (userId == null) return Unauthorized();

    //     var room = await _context.GameRooms
    //     .Include(room => room.Players)
    //     .ThenInclude(player => player.User)
    //     .FirstOrDefaultAsync(r => r.RoomId == roomId);
    //     if (room == null) return NotFound("Room not found");
    //     if (room.HostId.ToString() != userId) return Forbid();

    //     var match = new GameMatch
    //     {
    //         MatchId = Guid.NewGuid(),
    //         RoomId = roomId,
    //         StartTime = DateTime.UtcNow,
    //         Status = MatchStatus.Active
    //     };

    //     foreach (var roomPlayer in room.Players)
    //     {
    //         match.Players.Add(new MatchPlayer)
    //     }


    // }
}