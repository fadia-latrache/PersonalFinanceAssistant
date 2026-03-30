using MediatR;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.Budgets.Commands.CreateBudget;
using PersonalFinanceAssistant.Application.Budgets.Commands.DeleteBudget;
using PersonalFinanceAssistant.Application.Budgets.Commands.UpdateBudget;
using PersonalFinanceAssistant.Application.Budgets.Dtos;
using PersonalFinanceAssistant.Application.Budgets.Queries.GetBudgetById;
using PersonalFinanceAssistant.Application.Budgets.Queries.GetBudgets;

namespace PersonalFinanceAssistant.Api.endpoints
{
    public static class Budgetsendpoints
    {
        public static void MapBudgetsendpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/budgets").RequireAuthorization();
            group.MapPost("/", async ([FromBody] CreateBudgetCommand command, IMediator mediator) =>
            {
                var budgetId = await mediator.Send(command);
                return Results.Created($"/api/budgets/{budgetId}", budgetId);
            })
                .WithName("CreateBudget")
                .Produces<int>(StatusCodes.Status201Created);
            group.MapGet("/", async (IMediator mediator) =>
            {
                var budgets = await mediator.Send(new GetBudgetsQuery());
                return Results.Ok(budgets);
            })
            .WithName("GetBudgets")
            .Produces<List<BudgetDto>>(StatusCodes.Status200OK);

            group.MapGet("/{id}", async (int id, IMediator mediator) =>
            {
                var budget = await mediator.Send(new GetBudgetByIdQuery(id));
                return Results.Ok(budget);
            })
            .WithName("GetBudgetById")
            .Produces<BudgetDto>(StatusCodes.Status200OK);

            group.MapPut("/{id}", async (int id, [FromBody] UpdateBudgetCommand command, IMediator mediator) =>
            {
                if (id != command.Id)
                {
                    return Results.BadRequest();
                }
                await mediator.Send(command);
                return Results.NoContent();
            })
            .WithName("UpdateBudget")
            .Produces(StatusCodes.Status204NoContent)
            .Produces(StatusCodes.Status400BadRequest);

            group.MapDelete("/{id}", async (int id, IMediator mediator) =>
            {
                await mediator.Send(new DeleteBudgetCommand(id));
                return Results.NoContent();
            })
            .WithName("DeleteBudget")
            .Produces(StatusCodes.Status204NoContent);

        }
    }
}
