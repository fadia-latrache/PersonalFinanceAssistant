using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Transactions.Queries.GetAccountTransactions
{
    public record GetAccountTransactionsQuery(int AccountId) : IRequest<List<TransactionDto>>;

}
