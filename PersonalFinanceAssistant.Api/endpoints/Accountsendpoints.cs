using MediatR;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.Accounts.Commands.CreateAccount;
using PersonalFinanceAssistant.Application.Accounts.Commands.DeleteAccount;
using PersonalFinanceAssistant.Application.Accounts.Commands.UpdateAccount;
using PersonalFinanceAssistant.Application.Accounts.Dtos;
using PersonalFinanceAssistant.Application.Accounts.Queries.GetAccountById;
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
            group.MapGet("/{id}", async (int id, IMediator mediator) =>
            {
                var account = await mediator.Send(new GetAccountByIdQuery(id));
                return Results.Ok(account);
            })
            .WithName("GetAccountById")
            .Produces<AccountDto>(StatusCodes.Status200OK);

            group.MapPut("/{id}", async (int id, [FromBody] UpdateAccountCommand command, IMediator mediator) =>
            {
                if (id != command.Id)
                {
                    return Results.BadRequest();
                }
                await mediator.Send(command);
                return Results.NoContent();
            })
            .WithName("UpdateAccount")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest);

            group.MapDelete("/{id}", async (int id, IMediator mediator) =>
            {
                await mediator.Send(new DeleteAccountCommand(id));
                return Results.NoContent();
            })
            .WithName("DeleteAccount")
            .Produces(StatusCodes.Status204NoContent);
        }
    }
}
