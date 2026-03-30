using MediatR;
using PersonalFinanceAssistant.Application.Common.Interfaces;


namespace PersonalFinanceAssistant.Application.AI.Queries.GenerateFinancialAdvice
{
    public class GenerateFinancialAdviceQueryHandler : IRequestHandler<GenerateFinancialAdviceQuery, string>
    {
        private readonly IOpenAIService _openAIService;
        public GenerateFinancialAdviceQueryHandler(IOpenAIService openAIService)
        {
            _openAIService = openAIService;
        }
        public async Task<string> Handle(GenerateFinancialAdviceQuery request, CancellationToken
        cancellationToken)
        {
            return await _openAIService.GenerateFinancialAdviceAsync(request.UserFinancialSummary,
            request.UserGoals);
        }
    }
}
