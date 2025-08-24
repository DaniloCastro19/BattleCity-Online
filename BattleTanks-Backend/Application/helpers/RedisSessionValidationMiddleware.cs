using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

public class RedisSessionValidationMiddleware
{
    private readonly RequestDelegate _next;
    private readonly IConfiguration _configuration;

    public RedisSessionValidationMiddleware(RequestDelegate next, IConfiguration configuration)
    {
        _next = next;
        _configuration = configuration;
    }

    public async Task InvokeAsync(HttpContext context, IRedisService redisService)
    {
        var token = context.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();

        if (token != null)
        {
            if (ValidateToken(token, _configuration))
            {
                if (!await redisService.ValidateSessionAsync(token))
                {
                    context.Response.StatusCode = 401;
                    await context.Response.WriteAsync("Invalid or expired session");
                    return;
                }

                await AttachUserToContext(context, token);
            }
            else
            {
                context.Response.StatusCode = 401;
                await context.Response.WriteAsync("Invalid token");
                return;
            }
        }

        await _next(context);
    }

    private bool ValidateToken(string token, IConfiguration config)
    {
        try
        {
            var jwtSettings = config.GetSection("JwtSettings");
            var key = Encoding.ASCII.GetBytes(jwtSettings["Secret"]!);

            var tokenHandler = new JwtSecurityTokenHandler();
            tokenHandler.ValidateToken(token, new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(key),
                ValidateIssuer = true,
                ValidIssuer = jwtSettings["Issuer"],
                ValidateAudience = true,
                ValidAudience = jwtSettings["Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            }, out SecurityToken validatedToken);

            return true;
        }
        catch
        {
            return false;
        }
    }
    
    private async Task AttachUserToContext(HttpContext context, string token)
    {
        try
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var jwtToken = tokenHandler.ReadJwtToken(token);
            
            var userId = jwtToken.Claims.FirstOrDefault(x => x.Type == ClaimTypes.NameIdentifier);
            var username = jwtToken.Claims.FirstOrDefault(x => x.Type == ClaimTypes.Name);
            var email = jwtToken.Claims.FirstOrDefault(x => x.Type == ClaimTypes.Email);

            // Attach user info to the context
            if (userId != null)
            {
                context.Items["UserId"] = userId.Value;
            }

            if (username != null)
            {
                context.Items["Username"] = username.Value;
            }

            if (email != null)
            {
                context.Items["Email"] = email.Value;
            }
        }
        catch
        {
            // Attach nothing if error 
        }
    }

}