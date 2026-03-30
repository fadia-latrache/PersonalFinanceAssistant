using PersonalFinanceAssistant.Application.Common.Mappings;
using PersonalFinanceAssistant.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Budgets.Dtos
{
    public class BudgetDto : IMapFrom<Budget>
    {
        public int Id { get; init; }
        public int UserId { get; init; }
        public int CategoryId { get; init; }
        public string CategoryName { get; init; } = string.Empty;
        public decimal Amount { get; init; }
        public DateTime StartDate { get; init; }
        public DateTime EndDate { get; init; }
        public string? Notes { get; init; }
    }
}
