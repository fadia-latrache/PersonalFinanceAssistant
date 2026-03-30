using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Commands.CreateTransactionCategory
{
    public record class CreateTransactionCategoryCommand :IRequest<int>
    {
        
        public string Name { get; init; } = string.Empty;
        public string? Description { get; init; }

    }
}
