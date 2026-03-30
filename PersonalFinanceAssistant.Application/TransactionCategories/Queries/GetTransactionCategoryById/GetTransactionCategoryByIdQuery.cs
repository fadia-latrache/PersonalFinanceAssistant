using MediatR;
using PersonalFinanceAssistant.Application.Common.Mappings;
using PersonalFinanceAssistant.Application.TransactionCategories.Dtos;
using PersonalFinanceAssistant.Domain.Entities;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Queries.GetTransactionCategoryById
{
    public record GetTransactionCategoryByIdQuery(int Id) : IRequest<TransactionCategoryDto>;

 
}
