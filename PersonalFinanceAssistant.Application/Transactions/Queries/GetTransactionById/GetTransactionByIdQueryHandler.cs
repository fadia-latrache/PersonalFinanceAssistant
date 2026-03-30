using AutoMapper;
using MediatR;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Application.Transactions.Queries.GetAccountTransactions;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.Transactions.Queries.GetTransactionById
{
    public class GetTransactionByIdQueryHandler : IRequestHandler<GetTransactionByIdQuery, TransactionDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public GetTransactionByIdQueryHandler(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<TransactionDto> Handle(GetTransactionByIdQuery request, CancellationToken cancellationToken)
        {
            var transaction = await _unitOfWork.Transactions.GetByIdAsync(request.Id);

            if (transaction == null)
            {
                throw new NotFoundException(nameof(Transaction), request.Id);
            }

            var transactionDto = _mapper.Map<TransactionDto>(transaction);
            // Manually map CategoryName if needed, or ensure AutoMapper is configured to do so
            if (transaction.Category != null)
            {
                transactionDto.CategoryName = transaction.Category.Name;
            }

            return transactionDto;
        }
    }
}
