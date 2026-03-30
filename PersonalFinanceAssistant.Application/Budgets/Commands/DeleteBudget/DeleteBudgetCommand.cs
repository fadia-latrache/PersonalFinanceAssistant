using MediatR;

namespace PersonalFinanceAssistant.Application.Budgets.Commands.DeleteBudget
{
    public record DeleteBudgetCommand(int Id) : IRequest;
}
