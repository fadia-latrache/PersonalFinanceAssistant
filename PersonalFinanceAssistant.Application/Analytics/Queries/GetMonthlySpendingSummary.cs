using MediatR;
using PersonalFinanceAssistant.Application.Analytics.Dtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Analytics.Queries
{
    public record GetMonthlySpendingSummaryQuery(int UserId, int Year, int Month) : IRequest<List<MonthlySpendingSummaryDto>>;
   
}
