using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Hosting;
using PersonalFinanceAssistant.Application.Common.Interfaces;




namespace PersonalFinanceAssistant.Infrastructure.BackgroundServices
{
    public class MonthlySummaryService : BackgroundService
    {
        private readonly ILogger<MonthlySummaryService> _logger;
        private readonly IServiceScopeFactory _scopeFactory;
        public MonthlySummaryService(ILogger<MonthlySummaryService> logger, IServiceScopeFactory scopeFactory)
        {
            _logger = logger;
            _scopeFactory = scopeFactory;
        }
        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("Monthly Summary Service running.");
            while (!stoppingToken.IsCancellationRequested)
            {
                _logger.LogInformation("Monthly Summary Service performing work at: {Time}", DateTimeOffset.Now);
                using (var scope = _scopeFactory.CreateScope())
                {
                    var mediator = scope.ServiceProvider.GetRequiredService<IMediator>();
                    var currentUserService = scope.ServiceProvider.GetRequiredService<ICurrentUserService>();
                    // In a real scenario, you'd iterate through all users or specific users
                    // For demonstration, let's assume a fixed user ID or fetch from a list of active users.
                    // This example assumes a single user for simplicity or that the service is triggered per user.
                    // A more robust solution would involve a dedicated job for each user or a batch process.
                    // Placeholder for user ID. In a real app, this would come from a user store.
                    // For now, we'll skip the actual query execution as ICurrentUserService needs a HttpContext.
                    // The actual implementation would involve fetching all users and running the summary foreach.
                    // Example of how to call a query if a user context was available:
                    // var userId = "1"; // Example user ID
                    // var query = new GetMonthlySpendingSummaryQuery(DateTime.UtcNow.Year, DateTime.UtcNow.Month);
                    // var summary = await mediator.Send(query);
                    // _logger.LogInformation("Generated monthly summary for user {UserId}: {SummaryCount} items",userId, summary.Count);
                }
                await Task.Delay(TimeSpan.FromMinutes(30), stoppingToken); // Run every 30 minutes
            }
            _logger.LogInformation("Monthly Summary Service stopping.");
        }
    }
}
