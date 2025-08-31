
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
            HostId = userUID,
            HostName = user.Username,
            MaxPlayers = dto.maxPlayers,
        };

        _context.GameRooms.Add(room);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetRoomDetails), new {roomId = room.RoomId}, null);
    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpGet("{roomId}")]
    public async Task<IActionResult> GetRoomDetails(Guid roomId)
    {
        var room = await _context.GameRooms

            .FirstOrDefaultAsync(r => r.RoomId == roomId);

        if (room == null) return NotFound("Room not found");

        var response = new RoomDetailsDTO
        {
            RoomId = room.RoomId,
            Name = room.Name,
            HostName = room.HostName,
            HostId = room.HostId,
            MaxPlayers = room.MaxPlayers,
            CurrentPlayers = room.CurrentPlayers,
            Status = room.Status,
            CreatedAt = room.CreatedAt,
            Players = room.Players.Select(roomPlayer => new PlayerInfoDTO
            {
                UserId = roomPlayer.UserId,
                Username = roomPlayer.User.Username,
                IsHost = roomPlayer.UserId == room.HostId,
                JoinedAt = roomPlayer.JoinedAt
            }).ToList()
        };

        return Ok(response);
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


        var user = await _context.Users.FindAsync(userUID);
        if (user == null) return Unauthorized();

        try
        {
            room.AddPlayer(user);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Joined room successfully" });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(ex.Message);
        }
    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpPost("{roomId}/leave")]
    public async Task<IActionResult> LeaveRoom(Guid roomId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();
        var userUID = Guid.Parse(userId);

        var room = await _context.GameRooms
            // .Include(room => room.Players)
            .FirstOrDefaultAsync(room => room.RoomId == roomId);

        if (room == null) return NotFound("Room not found");

        // if host left, reasign a new one or close room
        if (room.HostId == userUID)
        {
            // Search for a new host among players in room
            var newHost = room.Players.FirstOrDefault(p => p.UserId != userUID);
            
            if (newHost != null)
            {
                var newHostUser = await _context.Users.FindAsync(newHost.UserId);
                room.HostId = newHost.UserId;
                room.HostName = newHostUser?.Username ?? "Unknown";
            }
            else
            {
                // If there are no more players left, delete room
                _context.GameRooms.Remove(room);
                await _context.SaveChangesAsync();
                return Ok(new { Message = "Room deleted as no players remain" });
            }
        }
        return Ok(new { Message = "Left room successfully" });
    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpPost("{roomId}/start")]
    public async Task<IActionResult> StartGame(Guid roomId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();
        var userUID = Guid.Parse(userId);

        var room = await _context.GameRooms.FindAsync(roomId);

        if (room == null) return NotFound("Room not found");

        // Verify user is the host
        if (room.HostId != userUID) return Forbid();

        // Change room status to started
        room.Status = RoomStatus.Started;
        await _context.SaveChangesAsync();

        // TODO: Notify game start via gamehub
        
        return Ok(new { Message = "Game started" });
    }
}
