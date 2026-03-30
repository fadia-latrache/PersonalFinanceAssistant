using PersonalFinanceAssistant.Application.Common.Mappings;
using PersonalFinanceAssistant.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Dtos
{
    public class TransactionCategoryDto : IMapFrom<TransactionCategory>
    {
        public int Id { get; init; }
        public int UserId { get; init; }
        public string Name { get; init; } = string.Empty;
        public string? Description { get; init; }
    }
}
