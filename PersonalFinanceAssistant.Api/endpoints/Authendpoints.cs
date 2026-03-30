using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.Common.Interfaces;


namespace PersonalFinanceAssistant.Api.endpoints
{
    public static class Authendpoints
    {
        public static void MapAuthendpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/auth");
            group.MapPost("/register", async ([FromBody] RegisterRequest request, IAuthService authService) =>
            {
                var (success, token, message) = await authService.RegisterAsync(request.Username, request.Email,
                request.Password);
                if (!success)
                {
                    return Results.BadRequest(new { Message = message });
                }
                return Results.Ok(new { Token = token, Message = message });
            })
            .WithName("RegisterUser")
            .AllowAnonymous();
            group.MapPost("/login", async ([FromBody] LoginRequest request, IAuthService authService) =>
            {
                var (success, token, message) = await authService.LoginAsync(request.Username, request.Password);
                if (!success)
                {
                    return Results.Unauthorized();
                }
                return Results.Ok(new { Token = token, Message = message });
            })
            .WithName("LoginUser")
            .AllowAnonymous();
        }
    }
    public record RegisterRequest(string Username, string Email, string Password);
    public record LoginRequest(string Username, string Password);
}

