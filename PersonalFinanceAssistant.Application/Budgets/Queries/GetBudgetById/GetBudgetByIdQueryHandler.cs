using AutoMapper;
using MediatR;
using PersonalFinanceAssistant.Application.Budgets.Dtos;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.Budgets.Queries.GetBudgetById
{
    public class GetBudgetByIdQueryHandler : IRequestHandler<GetBudgetByIdQuery, BudgetDto>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public GetBudgetByIdQueryHandler(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public async Task<BudgetDto> Handle(GetBudgetByIdQuery request, CancellationToken cancellationToken)
        {
            var budgets = await _unitOfWork.Budgets.FindAsync(b => b.Id == request.Id);
            var budget = budgets.FirstOrDefault();

            if (budget == null)
            {
                throw new NotFoundException(nameof(Budget), request.Id);
            }

            return _mapper.Map<BudgetDto>(budget);
        }
    }
}
