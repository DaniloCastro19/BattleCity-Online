
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/rooms")]
public class RoomsController : ControllerBase
{
    private readonly AppDbContext _context;

    public RoomsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetRooms([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
    {
        int PAGINATION_LIMIT = 10;
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > PAGINATION_LIMIT) pageSize = PAGINATION_LIMIT;

        var query = _context.GameRooms.AsNoTracking().Where(room =>
            room.Status == RoomStatus.Waiting &&
            room.CurrentPlayers < room.MaxPlayers
        );

        // Result Paginated
        var totalCount = await query.CountAsync();
        var rooms = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();
        var totalPages = (int)Math.Ceiling(totalCount / (double)pageSize);

        var response = rooms.Select(room => new RoomsResponseDTO(
            room.RoomId,
            room.Name,
            room.HostName,
            room.MaxPlayers,
            room.CurrentPlayers,
            room.Status
        )).ToList();

        return Ok(new
        {
            page,
            pageSize,
            totalCount,
            totalPages,
            rooms = response
        });
    }


    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpPost]
    public async Task<IActionResult> CreateRoom([FromBody] CreateRoomDTO dto)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (userId == null) return Unauthorized();
        var userUID = Guid.Parse(userId);

        var user = await _context.Users.FirstOrDefaultAsync(user => user.UserId == userUID);
        if (user == null) return Unauthorized();
        var room = new GameRoom
        {
            Name = dto.name,
            HostName = user.Username,
            MaxPlayers = dto.maxPlayers
        };

        _context.GameRooms.Add(room);
        await _context.SaveChangesAsync();

        return Created();
    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpPost("{roomId}/join")]
    public async Task<IActionResult> JoinRoom(Guid roomId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();
        var userUID = Guid.Parse(userId);

        var room = await _context.GameRooms.FirstOrDefaultAsync(room => room.RoomId == roomId);

        if (room == null) return NotFound("Room not found");

        if (room.Status != RoomStatus.Waiting) return Conflict("Room not waiting for players");

        if (room.CurrentPlayers >= room.MaxPlayers) return Conflict("Room is full");

        room.CurrentPlayers++;
        await _context.SaveChangesAsync();

        return Ok(new { Message = "Joined room successfully" });
    }
}
