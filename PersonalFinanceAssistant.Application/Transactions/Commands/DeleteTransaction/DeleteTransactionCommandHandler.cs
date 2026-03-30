using MediatR;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.Transactions.Commands.DeleteTransaction
{
    public class DeleteTransactionCommandHandler : IRequestHandler<DeleteTransactionCommand>
    {
        private readonly IUnitOfWork _unitOfWork;

        public DeleteTransactionCommandHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task Handle(DeleteTransactionCommand request, CancellationToken cancellationToken)
        {
            var transaction = await _unitOfWork.Transactions.GetByIdAsync(request.Id);

            if (transaction == null)
            {
                throw new NotFoundException(nameof(Transaction), request.Id);
            }

            _unitOfWork.Transactions.Remove(transaction);
            await _unitOfWork.CompleteAsync();
        }
    }
}
