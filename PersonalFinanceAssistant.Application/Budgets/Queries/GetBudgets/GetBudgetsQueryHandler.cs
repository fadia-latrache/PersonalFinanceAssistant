using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using PersonalFinanceAssistant.Application.Budgets.Dtos;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.Budgets.Queries.GetBudgets
{
    public class GetBudgetsQueryHandler : IRequestHandler<GetBudgetsQuery, List<BudgetDto>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly ICurrentUserService _currentUserService;

        public GetBudgetsQueryHandler(IUnitOfWork unitOfWork, IMapper mapper, ICurrentUserService currentUserService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _currentUserService = currentUserService;
        }

        public async Task<List<BudgetDto>> Handle(GetBudgetsQuery request, CancellationToken cancellationToken)
        {
            var userIdString = _currentUserService.UserId;
            if (!int.TryParse(userIdString, out var userId))
            {
                return new List<BudgetDto>();
            }

            var budgets = await _unitOfWork.Budgets
                .FindAsync(b => b.UserId == userId);

            return _mapper.Map<List<BudgetDto>>(budgets.ToList());
        }
    }
}
