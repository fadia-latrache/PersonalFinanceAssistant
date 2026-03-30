using MediatR;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Commands.DeleteTransactionCategory
{
    public record DeleteTransactionCategoryCommand(int Id) : IRequest;
}
