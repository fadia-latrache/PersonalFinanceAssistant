using MediatR;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.TransactionCategories.Commands.CreateTransactionCategory;

namespace PersonalFinanceAssistant.Api.endpoints
{
    public static class TransactionCategoriesendpoints
    {
        public static void MapTransactionCategoriesendpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/categories").RequireAuthorization();
            group.MapPost("/", async ([FromBody] CreateTransactionCategoryCommand command, IMediator mediator) =>
            {
                var categoryId = await mediator.Send(command);
                return Results.Created($"/api/categories/{categoryId}", categoryId);
            })
            .WithName("CreateTransactionCategory")
            .Produces<int>(StatusCodes.Status201Created);
            // TODO: Add GetTransactionCategoriesQuery, UpdateTransactionCategoryCommand,DeleteTransactionCategoryCommand, GetTransactionCategoryByIdQuery
        }
    }
}
    
