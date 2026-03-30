using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Budgets.Commands.CreateBudget
{
    public record CreateBudgetCommand : IRequest<int>
    {
        public int CategoryId { get; init; }
        public decimal Amount { get; init; }
        public DateTime StartDate { get; init; }
        public DateTime endDate { get; init; }
        public string? Notes { get; init; }
    }

}
