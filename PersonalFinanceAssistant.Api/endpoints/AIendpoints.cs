using MediatR;
using Microsoft.AspNetCore.Mvc;
using PersonalFinanceAssistant.Application.AI.Queries.GenerateFinancialAdvice;
using PersonalFinanceAssistant.Application.AI.Queries.SummarizeSpending;

namespace PersonalFinanceAssistant.Api.endpoints
{
    public static class AIendpoints
    {
        public static void MapAIendpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/ai").RequireAuthorization();
            group.MapPost("/advice", async ([FromBody] GenerateFinancialAdviceQuery query, IMediator mediator) =>
            {
                var advice = await mediator.Send(query);
                return Results.Ok(new { Advice = advice });
            })
            .WithName("GenerateFinancialAdvice")
            .Produces<string>(StatusCodes.Status200OK);
            group.MapPost("/summarize-spending", async ([FromBody] SummarizeSpendingQuery query, IMediator
            mediator) =>
            {
                var summary = await mediator.Send(query);
                return Results.Ok(new { Summary = summary });
            })
            .WithName("SummarizeSpending")
            .Produces<string>(StatusCodes.Status200OK);
            // TODO: Add Chat endpoint
        }
    }
}
