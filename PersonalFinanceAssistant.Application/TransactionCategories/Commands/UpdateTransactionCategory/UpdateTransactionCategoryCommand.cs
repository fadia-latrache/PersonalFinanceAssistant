using MediatR;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Commands.UpdateTransactionCategory
{
    public record UpdateTransactionCategoryCommand : IRequest
    {
        public int Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public string? Description { get; init; }
    }
}
