using MediatR;
using PersonalFinanceAssistant.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Transactions.Commands.CreateTransaction
{
    public record CreateTransactionCommand : IRequest<int>
    {
        public int AccountId { get; init; }
        public int CategoryId { get; init; }
        public decimal Amount { get; init; }
        public TransactionType Type { get; init; }
        public DateTime Date { get; init; }
        public string Description { get; init; } = string.Empty;
        public string? Notes { get; init; }
    }
}
