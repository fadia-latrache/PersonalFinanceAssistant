using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.AI.Queries.GenerateFinancialAdvice
{
    public record GenerateFinancialAdviceQuery(string UserFinancialSummary, string UserGoals) : IRequest<string>;

}
