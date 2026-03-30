using MediatR;
using PersonalFinanceAssistant.Application.Budgets.Dtos;
using PersonalFinanceAssistant.Application.Common.Mappings;
using PersonalFinanceAssistant.Domain.Entities;

namespace PersonalFinanceAssistant.Application.Budgets.Queries.GetBudgetById
{
    public record GetBudgetByIdQuery(int Id) : IRequest<BudgetDto>;


}
