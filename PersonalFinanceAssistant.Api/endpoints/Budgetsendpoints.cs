using MediatR;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.Budgets.Commands.CreateBudget;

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
            // TODO: Add GetBudgetsQuery, UpdateBudgetCommand, DeleteBudgetCommand, GetBudgetByIdQuery

        }
    }
}
