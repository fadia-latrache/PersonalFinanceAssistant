using MediatR;
using Microsoft.Extensions.Logging;
using PersonalFinanceAssistant.Application.Analytics.Queries;
using PersonalFinanceAssistant.Domain.Interfaces;

using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Analytics.Commands.GenerateAllUsersMonthlySummaries
{
    public class GenerateAllUsersMonthlySummariesCommandHandler :
IRequestHandler<GenerateAllUsersMonthlySummariesCommand, Unit>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMediator _mediator;
        private readonly ILogger<GenerateAllUsersMonthlySummariesCommandHandler> _logger; // Injected ILogger
        public GenerateAllUsersMonthlySummariesCommandHandler(IUnitOfWork unitOfWork, IMediator mediator,
        ILogger<GenerateAllUsersMonthlySummariesCommandHandler> logger)
        {
            _unitOfWork = unitOfWork;
            _mediator = mediator;
            _logger = logger;
        }
        public async Task<Unit> Handle(GenerateAllUsersMonthlySummariesCommand request, CancellationToken
        cancellationToken)
        {
            _logger.LogInformation("Starting generation of monthly financial summaries for all users.");
            var users = await _unitOfWork.Users.GetAllAsync();
            var currentYear = DateTime.UtcNow.Year;
            var currentMonth = DateTime.UtcNow.Month;
            foreach (var user in users)
            {
                try
                {
                    // ... logic to generate summary for user ...
                    _logger.LogInformation("Generated monthly summary for user: {UserId}", user.Id);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error generating monthly summary for user {UserId}", user.Id);
                }
            }
            _logger.LogInformation("Finished generation of monthly financial summaries for all users.");
            return Unit.Value;
        }
    }
}


