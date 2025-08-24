using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// DB Configuration
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// MQTT Configuration
builder.Services.Configure<MqttSettings>(builder.Configuration.GetSection("MqttSettings"));

builder.Services.AddSingleton<MqttClientService>();
builder.Services.AddSingleton<IHostedService>(provider =>
    provider.GetRequiredService<MqttClientService>()
);
builder.Services.AddSingleton<IMqttClientService>(provider =>
    provider.GetRequiredService<MqttClientService>()
);

// Redis Configuration
builder.Services.AddSingleton<IConnectionMultiplexer>(sp =>
{
    var configuration = ConfigurationOptions.Parse(builder.Configuration.GetConnectionString("Redis"));
    configuration.AbortOnConnectFail = false; 
    return ConnectionMultiplexer.Connect(configuration);
});
builder.Services.AddSingleton<IRedisService, RedisService>();

// JWT Config
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var key = Encoding.ASCII.GetBytes(jwtSettings["Secret"]!);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidateAudience = true,
        ValidAudience = jwtSettings["Audience"],
        ValidateLifetime = true
    };
});

// Add services to the container.
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(config =>
{
    config.SwaggerDoc("v1", new OpenApiInfo { Title = "BattleCity API", Version = "v1" });
    config.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "JWT Authorization header",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer"
    });

    config.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                     Id = "Bearer"
                }
            },
            new string[]{}
        }
    });
});

builder.Services.AddControllers();
builder.Services.AddSignalR();
builder.Services.AddCors(options =>
{
    options.AddPolicy("CorsPolicy", builder =>
        builder.WithOrigins("http://localhost:4200")
        .AllowAnyMethod()
        .AllowAnyHeader()
        .AllowCredentials()
    );
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Auth Controllers
app.MapPost("/api/auth/register", async (UserRegisterDTO dto, AppDbContext context) =>
{
    if (await context.Users.AnyAsync(user => user.Username == dto.username)) return Results.Conflict("User Already exist");
    var (hash, salt) = PasswordHelper.CreatePasswordHash(dto.password);
    var user = new User
    {
        Username = dto.username,
        Email = dto.email,
        PasswordHash = hash,
        PasswordSalt = salt,
    };
    context.Users.Add(user);
    await context.SaveChangesAsync();

    return Results.Created();
});

app.MapPost("/api/auth/login", async (UserLoginDTO dto, AppDbContext context, IConfiguration config, IRedisService redisService) =>
{
    var user = await context.Users.FirstOrDefaultAsync(user => user.Email == dto.email);
    if (user == null || !PasswordHelper.VerifyPassword(dto.password, user.PasswordHash, user.PasswordSalt)) return Results.Unauthorized();

    var token = PasswordHelper.GenerateJwtToken(user, config);
    var expiration = TimeSpan.FromHours(24);
    await redisService.StoreSessionAsync(token, user.UserId.ToString(), expiration);
    return Results.Ok(new { token });
});

app.MapPost("/api/auth/logout", async (HttpContext context, IRedisService redisService) =>
{
    var token = context.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();
    if (token != null)
    {
        await redisService.RemoveSessionAsync(token);
    }
    return Results.Ok(new { message = "Logged out successfully" });
}).RequireAuthorization();

app.MapGet("/api/auth/session/check", async (HttpContext context, IRedisService redisService) =>
{
    Console.WriteLine("ON controller");

    var token = context.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();
    if (token == null)
    {
        Console.WriteLine("ON token null");
        return Results.Unauthorized();
    }

    var isValid = await redisService.ValidateSessionAsync(token);
    if (!isValid)
    {
        Console.WriteLine("ON token invalid");
        return Results.Unauthorized();
    }
    // get user info from token
    var tokenHandler = new JwtSecurityTokenHandler();
    var jwtToken = tokenHandler.ReadJwtToken(token);

    var userIdClaim = jwtToken.Claims.FirstOrDefault(x => x.Type == ClaimTypes.NameIdentifier);
    var usernameClaim = jwtToken.Claims.FirstOrDefault(x => x.Type == ClaimTypes.Name);
    
    if (userIdClaim == null || usernameClaim == null)
    {
        return Results.Unauthorized();
    }
    
    var userId = userIdClaim.Value;
    var username = usernameClaim.Value;
    
    return Results.Ok(new
    {
        valid = true,
        userId,
        username,
        expires = jwtToken.ValidTo
    });
    // try
    // {

    // }
    // catch
    // {
    //     Console.WriteLine("else");
    //     return Results.Unauthorized();
    // }

}).RequireAuthorization();

app.MapPost("/api/auth/session/invalidate-all", async (HttpContext context, IRedisService redisService) =>
{
    var userId = context.User.FindFirstValue(ClaimTypes.NameIdentifier);
    if (userId == null)
    {
        return Results.Unauthorized();
    }

    var invalidatedCount = await redisService.InvalidateAllUserSessions(userId);

    return Results.Ok(new
    {
        message = $"Invalidated {invalidatedCount} sessions",
        invalidatedCount
    });
}).RequireAuthorization();


// Room Controllers
app.MapGet("/api/rooms", async (
    HttpContext http,
    AppDbContext context,
    [FromQuery] int page,
    [FromQuery] int pageSize=1
    ) =>
{
    int PAGINATION_LIMIT = 10;
    if (page < 1) page = 1;
    if (pageSize < 1 || pageSize > PAGINATION_LIMIT) pageSize = PAGINATION_LIMIT;

    var query = context.GameRooms.AsNoTracking().Where(room =>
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
    // DTO Mapping 
    var response = rooms.Select(room => new RoomsResponseDTO(
        room.RoomId,
        room.Name,
        room.HostName,
        room.MaxPlayers,
        room.CurrentPlayers,
        room.Status
    )).ToList();

    return Results.Ok(new
    {
        page,
        pageSize,
        totalCount,
        totalPages,
        rooms = response
    });
});


app.MapPost("/api/rooms", async (CreateRoomDTO dto, AppDbContext context, HttpContext http) =>
{
    var userId = http.User.FindFirstValue(ClaimTypes.NameIdentifier);
    if (userId == null) return Results.Unauthorized();
    var userUid = Guid.Parse(userId);
    var user = await context.Users.FirstOrDefaultAsync(user => user.UserId == userUid);

    var room = new GameRoom
    {
        Name = dto.name,
        HostName = user.Username,
        MaxPlayers = dto.maxPlayers
    };

    context.GameRooms.Add(room);

    await context.SaveChangesAsync();

    return Results.Created();
})
.RequireAuthorization()
.WithOpenApi();

app.MapPost("/api/rooms/{roomId}/join", async (Guid roomId, AppDbContext context, HttpContext http) =>
{
    var userId = Guid.Parse(http.User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    var room = await context.GameRooms.FirstOrDefaultAsync(room => room.RoomId == roomId);

    if (room == null) return Results.NotFound("Room not found");

    if (room.Status != RoomStatus.Waiting) return Results.Conflict("Room not waiting for players");

    if (room.CurrentPlayers >= room.MaxPlayers) return Results.Conflict("Room is full");

    room.CurrentPlayers++;
    await context.SaveChangesAsync();

    return Results.Ok(new { Message = "Joined room successfully" });
})
.RequireAuthorization()
.WithOpenApi();


app.UseAuthentication();
app.UseMiddleware<RedisSessionValidationMiddleware>();
app.UseAuthorization();

app.UseCors("CorsPolicy");
app.UseHttpsRedirection();
app.MapControllers();
app.MapHub<PlayerHub>("/playerhub");
app.MapHub<GameHub>("/gamehub");
app.Run();
