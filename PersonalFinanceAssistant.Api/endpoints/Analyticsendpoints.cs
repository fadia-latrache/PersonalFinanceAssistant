using MediatR;
using PersonalFinanceAssistant.Application.Analytics.Dtos;
using PersonalFinanceAssistant.Application.Analytics.Queries;
using PersonalFinanceAssistant.Application.Common.Interfaces;

namespace PersonalFinanceAssistant.Api.endpoints
{
    public static class Analyticsendpoints
    {
        public static void MapAnalyticsendpoints(this IEndpointRouteBuilder app)
        {
            var group = app.MapGroup("/api/analytics").RequireAuthorization();
            group.MapGet("/monthly-spending/{year}/{month}", async (int year, int month, IMediator mediator, ICurrentUserService currentUserService) =>
            {
                if (!int.TryParse(currentUserService.UserId, out var userId))
                {
                    return Results.Unauthorized();
                }

                var query = new GetMonthlySpendingSummaryQuery(userId, year, month);
                var result = await mediator.Send(query);
                return Results.Ok(result);
            })
            .WithName("GetMonthlySpendingSummary")
            .Produces<List<MonthlySpendingSummaryDto>>(StatusCodes.Status200OK);

            group.MapGet("/monthly-spending/{year}/{month}/pdf", async (int year, int month, IMediator mediator,
             IFileExportService fileExportService, ICurrentUserService currentUserService) =>
            {
                if (!int.TryParse(currentUserService.UserId, out var userId))
                {
                    return Results.Unauthorized();
                }

                var query = new GetMonthlySpendingSummaryQuery(userId, year, month);
                var data = await mediator.Send(query);
                var pdfBytes = await fileExportService.ExportMonthlySpendingToPdfAsync(data, year, month);
                return Results.File(pdfBytes, "application/pdf", $"MonthlySpendingSummary_{year}_{month}.pdf");
            })
             .WithName("ExportMonthlySpendingToPdf")
             .Produces(StatusCodes.Status200OK);
        }
    }

}
