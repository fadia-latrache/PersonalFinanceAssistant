using MediatR;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.Transactions.Commands.CreateTransaction;
using PersonalFinanceAssistant.Application.Transactions.Queries.GetAccountTransactions;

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
            // TODO: Add UpdateTransactionCommand, DeleteTransactionCommand, GetTransactionByIdQuery
        }
    }
}
