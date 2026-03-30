using MediatR;

namespace PersonalFinanceAssistant.Application.Budgets.Commands.UpdateBudget
{
    public record UpdateBudgetCommand : IRequest
    {
        public int Id { get; init; }
        public int CategoryId { get; init; }
        public decimal Amount { get; init; }
        public DateTime StartDate { get; init; }
        public DateTime EndDate { get; init; }
        public string? Notes { get; init; }
    }
}
