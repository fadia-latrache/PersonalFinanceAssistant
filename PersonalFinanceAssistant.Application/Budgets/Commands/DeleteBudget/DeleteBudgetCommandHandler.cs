using MediatR;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.Budgets.Commands.DeleteBudget
{
    public class DeleteBudgetCommandHandler : IRequestHandler<DeleteBudgetCommand>
    {
        private readonly IUnitOfWork _unitOfWork;

        public DeleteBudgetCommandHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task Handle(DeleteBudgetCommand request, CancellationToken cancellationToken)
        {
            var budget = await _unitOfWork.Budgets.GetByIdAsync(request.Id);

            if (budget == null)
            {
                throw new NotFoundException(nameof(Budget), request.Id);
            }

            _unitOfWork.Budgets.Remove(budget);
            await _unitOfWork.CompleteAsync();
        }
    }
}
