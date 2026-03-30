using MediatR;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.Accounts.Commands.CreateAccount;
using PersonalFinanceAssistant.Application.Accounts.Queries.GetAccounts;

namespace PersonalFinanceAssistant.Api.endpoints
{
    public static class Accountsendpoints
    {
        public static void MapAccountsendpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/accounts").RequireAuthorization();
            group.MapPost("/", async ([FromBody] CreateAccountCommand command, IMediator mediator) =>
            {
                var accountId = await mediator.Send(command);
                return Results.Created($"/api/accounts/{accountId}", accountId);
            })
            .WithName("CreateAccount")
            .Produces<int>(StatusCodes.Status201Created);
            group.MapGet("/", async (IMediator mediator) =>
            {
                var accounts = await mediator.Send(new GetAccountsQuery());
                return Results.Ok(accounts);
            })
            .WithName("GetAccounts")
            .Produces<List<AccountDto>>(StatusCodes.Status200OK);
            // TODO: Add UpdateAccountCommand, DeleteAccountCommand, GetAccountByIdQuery
        }
    }
}
