using MediatR;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Budgets.Commands.CreateBudget
{
    public class CreateBudgetCommandHandler : IRequestHandler<CreateBudgetCommand,int>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICurrentUserService _currentUserService;

        public CreateBudgetCommandHandler(IUnitOfWork unitOfWork, ICurrentUserService currentUserService)
        {
            _unitOfWork = unitOfWork;
            _currentUserService = currentUserService;
        }

        public async Task<int> Handle(CreateBudgetCommand request, CancellationToken cancellationToken)
        {
            if (string.IsNullOrEmpty(_currentUserService.UserId))
            {
                throw new UnauthorizedAccessException("User is not authenticated.");
            }
            var budget = new Budget
            {
                UserId = int.Parse(_currentUserService.UserId),
                CategoryId = request.CategoryId,
                Amount = request.Amount,
                StartDate = request.StartDate,
                endDate = request.endDate,
                Notes = request.Notes,
                Created = DateTime.UtcNow,
                CreatedBy = _currentUserService.UserId
            };
            await _unitOfWork.Budgets.AddAsync(budget);
            await _unitOfWork.CompleteAsync();
            return budget.Id;
        }


    }
}
