using MediatR;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.AI.Queries.SummarizeSpending
{
    public class SummarizeSpendingQueryHandler : IRequestHandler<SummarizeSpendingQuery, string>
    {
        private readonly IOpenAIService _openAIService;
        public SummarizeSpendingQueryHandler(IOpenAIService openAIService)
        {
            _openAIService = openAIService;
        }
        public async Task<string> Handle(SummarizeSpendingQuery request, CancellationToken cancellationToken)
        {
            return await _openAIService.SummarizeSpendingAsync(request.SpendingData);
        }
    }

}
