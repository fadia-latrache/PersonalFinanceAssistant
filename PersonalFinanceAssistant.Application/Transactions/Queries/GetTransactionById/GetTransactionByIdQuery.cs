using MediatR;
using PersonalFinanceAssistant.Application.Transactions.Queries.GetAccountTransactions;

namespace PersonalFinanceAssistant.Application.Transactions.Queries.GetTransactionById
{
    public record GetTransactionByIdQuery(int Id) : IRequest<TransactionDto>;
}