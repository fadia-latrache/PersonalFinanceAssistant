using MediatR;
using PersonalFinanceAssistant.Domain.Enums;

namespace PersonalFinanceAssistant.Application.Transactions.Commands.UpdateTransaction
{
    public record UpdateTransactionCommand : IRequest
    {
        public int Id { get; init; }
        public int AccountId { get; init; }
        public int CategoryId { get; init; }
        public decimal Amount { get; init; }
        public TransactionType Type { get; init; }
        public DateTime Date { get; init; }
        public string Description { get; init; } = string.Empty;
        public string? Notes { get; init; }
    }
}
