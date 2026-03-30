using MediatR;

namespace PersonalFinanceAssistant.Application.Transactions.Commands.DeleteTransaction
{
    public record DeleteTransactionCommand(int Id) : IRequest;
}
