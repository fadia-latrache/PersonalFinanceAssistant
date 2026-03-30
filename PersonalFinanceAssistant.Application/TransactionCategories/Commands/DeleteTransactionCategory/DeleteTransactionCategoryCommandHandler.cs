using MediatR;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Commands.DeleteTransactionCategory
{
    public class DeleteTransactionCategoryCommandHandler : IRequestHandler<DeleteTransactionCategoryCommand>
    {
        private readonly IUnitOfWork _unitOfWork;

        public DeleteTransactionCategoryCommandHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task Handle(DeleteTransactionCategoryCommand request, CancellationToken cancellationToken)
        {
            var category = await _unitOfWork.TransactionCategories.GetByIdAsync(request.Id);

            if (category == null)
            {
                throw new NotFoundException(nameof(TransactionCategory), request.Id);
            }

            _unitOfWork.TransactionCategories.Remove(category);
            await _unitOfWork.CompleteAsync();
        }
    }
}
