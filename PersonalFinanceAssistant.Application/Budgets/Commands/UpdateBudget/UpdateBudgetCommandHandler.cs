using MediatR;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.Budgets.Commands.UpdateBudget
{
    public class UpdateBudgetCommandHandler : IRequestHandler<UpdateBudgetCommand>
    {
        private readonly IUnitOfWork _unitOfWork;

        public UpdateBudgetCommandHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task Handle(UpdateBudgetCommand request, CancellationToken cancellationToken)
        {
            var budget = await _unitOfWork.Budgets.GetByIdAsync(request.Id);

            if (budget == null)
            {
                throw new NotFoundException(nameof(Budget), request.Id);
            }

            budget.CategoryId = request.CategoryId;
            budget.Amount = request.Amount;
            budget.StartDate = request.StartDate;
            budget.endDate = request.EndDate;
            budget.Notes = request.Notes;

            _unitOfWork.Budgets.Update(budget);
            await _unitOfWork.CompleteAsync();
        }
    }
}
