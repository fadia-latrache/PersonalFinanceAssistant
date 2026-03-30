using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.AI.Queries.SummarizeSpending
{
    public record SummarizeSpendingQuery(string SpendingData) : IRequest<string>;

}
