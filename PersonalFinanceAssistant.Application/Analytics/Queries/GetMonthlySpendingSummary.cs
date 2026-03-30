using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Analytics.Queries
{
    public record GetMonthlySpendingSummaryQuery(int UserId, int Year, int Month) : IRequest<List<MonthlySpendingSummaryDto>>;
    public class MonthlySpendingSummaryDto
    {
        public string CategoryName { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
    }
}
