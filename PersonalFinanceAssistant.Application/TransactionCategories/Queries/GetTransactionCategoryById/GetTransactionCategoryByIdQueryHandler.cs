using AutoMapper;
using MediatR;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Application.TransactionCategories.Dtos;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Queries.GetTransactionCategoryById
{
    public class GetTransactionCategoryByIdQueryHandler : IRequestHandler<GetTransactionCategoryByIdQuery, TransactionCategoryDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public GetTransactionCategoryByIdQueryHandler(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<TransactionCategoryDto> Handle(GetTransactionCategoryByIdQuery request, CancellationToken cancellationToken)
        {
            var category = await _unitOfWork.TransactionCategories.GetByIdAsync(request.Id);

            if (category == null)
            {
                throw new NotFoundException(nameof(TransactionCategory), request.Id);
            }

            return _mapper.Map<TransactionCategoryDto>(category);
        }
    }
}
