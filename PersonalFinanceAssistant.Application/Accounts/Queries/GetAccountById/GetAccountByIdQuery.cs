using MediatR;
using PersonalFinanceAssistant.Application.Accounts.Dtos;

namespace PersonalFinanceAssistant.Application.Accounts.Queries.GetAccountById
{
    public record GetAccountByIdQuery(int Id) : IRequest<AccountDto>;
}
