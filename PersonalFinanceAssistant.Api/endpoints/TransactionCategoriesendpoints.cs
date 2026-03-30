using MediatR;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.TransactionCategories.Commands.CreateTransactionCategory;
using PersonalFinanceAssistant.Application.TransactionCategories.Commands.DeleteTransactionCategory;
using PersonalFinanceAssistant.Application.TransactionCategories.Commands.UpdateTransactionCategory;
using PersonalFinanceAssistant.Application.TransactionCategories.Dtos;
using PersonalFinanceAssistant.Application.TransactionCategories.Queries.GetTransactionCategories;
using PersonalFinanceAssistant.Application.TransactionCategories.Queries.GetTransactionCategoryById;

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
            group.MapGet("/", async (IMediator mediator) =>
            {
                var categories = await mediator.Send(new GetTransactionCategoriesQuery());
                return Results.Ok(categories);
            })
            .WithName("GetTransactionCategories")
            .Produces<List<TransactionCategoryDto>>(StatusCodes.Status200OK);

            group.MapGet("/{id}", async (int id, IMediator mediator) =>
            {
                var category = await mediator.Send(new GetTransactionCategoryByIdQuery(id));
                return Results.Ok(category);
            })
            .WithName("GetTransactionCategoryById")
            .Produces<TransactionCategoryDto>(StatusCodes.Status200OK);

            group.MapPut("/{id}", async (int id, [FromBody] UpdateTransactionCategoryCommand command, IMediator mediator) =>
            {
                if (id != command.Id)
                {
                    return Results.BadRequest();
                }
                await mediator.Send(command);
                return Results.NoContent();
            })
            .WithName("UpdateTransactionCategory")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest);

            group.MapDelete("/{id}", async (int id, IMediator mediator) =>
            {
                await mediator.Send(new DeleteTransactionCategoryCommand(id));
                return Results.NoContent();
            })
            .WithName("DeleteTransactionCategory")
            .Produces(StatusCodes.Status204NoContent);
        }
    }
}
    
