using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _config;
    private readonly IRedisService _redisService;

    public AuthController(AppDbContext context, IConfiguration config, IRedisService redisService)
    {
        _context = context;
        _config = config;
        _redisService = redisService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] UserRegisterDTO dto)
    {
        if (await _context.Users.AnyAsync(user => user.Username == dto.username))
        {
            return Conflict("User Already exist");
        }
        var (hash, salt) = PasswordHelper.CreatePasswordHash(dto.password);
        var user = new User
        {
            Username = dto.username,
            Email = dto.email,
            PasswordHash = hash,
            PasswordSalt = salt,
        };
        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetUser),
            new { id = user.UserId },
            user
        );
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] UserLoginDTO dto)
    {
        var user = await _context.Users
        .AsNoTracking()
        .FirstOrDefaultAsync(user => user.Email == dto.email);

        if (user == null || !PasswordHelper.VerifyPassword(dto.password, user.PasswordHash, user.PasswordSalt)) return Unauthorized();

        var token = PasswordHelper.GenerateJwtToken(user, _config);
        var expiration = TimeSpan.FromHours(24);
        await _redisService.StoreSessionAsync(token, user.UserId.ToString(), expiration);
        return Ok(new { token });
    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        var token = HttpContext.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();
        if (token != null)
        {
            await _redisService.RemoveSessionAsync(token);
        }
        return Ok(new { message = "Logged out successfully" });
    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpGet("session/check")]
    public async Task<IActionResult> CheckSession()
    {

        var token = HttpContext.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();
        if (token == null)
        {
            return Unauthorized();
        }

        var isValid = await _redisService.ValidateSessionAsync(token);
        if (!isValid)
        {
            return Unauthorized();
        }
        // get user info from token
        var tokenHandler = new JwtSecurityTokenHandler();
        if (!tokenHandler.CanReadToken(token)) return Unauthorized();
        
        var jwtToken = tokenHandler.ReadJwtToken(token);

        var userIdClaim = jwtToken.Claims.FirstOrDefault(x => x.Type == "nameid");
        var usernameClaim = jwtToken.Claims.FirstOrDefault(x => x.Type == "unique_name");

        if (userIdClaim == null || usernameClaim == null)
        {
            return Unauthorized();
        }

        var userId = userIdClaim.Value;
        var username = usernameClaim.Value;


        return Ok(new
        {
            valid = true,
            userId,
            username,
            expires = jwtToken.ValidTo
        });
    }

    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [HttpPost("session/invalidate-all")]
    public async Task<IActionResult> InvalidateAllSessions()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
        {
            return Unauthorized();
        }

        var invalidatedCount = await _redisService.InvalidateAllUserSessions(userId);

        return Ok(new
        {
            message = $"Invalidated {invalidatedCount} sessions",
            invalidatedCount
        });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetUser(Guid id)
    {
        var user = await _context.Users.FindAsync(id);
        if (user == null)
        {
            return NotFound();
        }
        return Ok(new { userId = user.UserId, username = user.Username, email = user.Email });
    }
}