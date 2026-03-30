using MediatR;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.Transactions.Commands.CreateTransaction;
using PersonalFinanceAssistant.Application.Transactions.Commands.DeleteTransaction;
using PersonalFinanceAssistant.Application.Transactions.Commands.UpdateTransaction;
using PersonalFinanceAssistant.Application.Transactions.Queries.GetAccountTransactions;
using PersonalFinanceAssistant.Application.Transactions.Queries.GetTransactionById;

namespace PersonalFinanceAssistant.Api.endpoints
{
    public static class Transactionsendpoints
    {
        public static void MapTransactionsendpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/transactions").RequireAuthorization();
            group.MapPost("/", async ([FromBody] CreateTransactionCommand command, IMediator mediator) =>
            {
                var transactionId = await mediator.Send(command);
                return Results.Created($"/api/transactions/{transactionId}", transactionId);
            })
            .WithName("CreateTransaction")
            .Produces<int>(StatusCodes.Status201Created);
            group.MapGet("/account/{accountId}", async (int accountId, IMediator mediator) =>
            {
                var transactions = await mediator.Send(new GetAccountTransactionsQuery(accountId));
                return Results.Ok(transactions);
            })
            .WithName("GetAccountTransactions")
            .Produces<List<TransactionDto>>(StatusCodes.Status200OK);
            group.MapGet("/{id}", async (int id, IMediator mediator) =>
            {
                var transaction = await mediator.Send(new GetTransactionByIdQuery(id));
                return Results.Ok(transaction);
            })
            .WithName("GetTransactionById")
            .Produces<TransactionDto>(StatusCodes.Status200OK);

            group.MapPut("/{id}", async (int id, [FromBody] UpdateTransactionCommand command, IMediator mediator) =>
            {
                if (id != command.Id)
                {
                    return Results.BadRequest();
                }
                await mediator.Send(command);
                return Results.NoContent();
            })
            .WithName("UpdateTransaction")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest);

            group.MapDelete("/{id}", async (int id, IMediator mediator) =>
            {
                await mediator.Send(new DeleteTransactionCommand(id));
                return Results.NoContent();
            })
            .WithName("DeleteTransaction")
            .Produces(StatusCodes.Status204NoContent);
        }
    }
}
