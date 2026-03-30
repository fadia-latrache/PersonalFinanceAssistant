using MediatR;
using PersonalFinanceAssistant.Application.Common.Mappings;
using PersonalFinanceAssistant.Application.TransactionCategories.Dtos;
using PersonalFinanceAssistant.Domain.Entities;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Queries.GetTransactionCategories
{
    public record GetTransactionCategoriesQuery : IRequest<List<TransactionCategoryDto>>;

   
}
