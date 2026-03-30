using MediatR;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Commands.UpdateTransactionCategory
{
    public class UpdateTransactionCategoryCommandHandler : IRequestHandler<UpdateTransactionCategoryCommand>
    {
        private readonly IUnitOfWork _unitOfWork;

        public UpdateTransactionCategoryCommandHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task Handle(UpdateTransactionCategoryCommand request, CancellationToken cancellationToken)
        {
            var category = await _unitOfWork.TransactionCategories.GetByIdAsync(request.Id);

            if (category == null)
            {
                throw new NotFoundException(nameof(TransactionCategory), request.Id);
            }

            category.Name = request.Name;
            category.Description = request.Description;

            _unitOfWork.TransactionCategories.Update(category);
            await _unitOfWork.CompleteAsync();
        }
    }
}
