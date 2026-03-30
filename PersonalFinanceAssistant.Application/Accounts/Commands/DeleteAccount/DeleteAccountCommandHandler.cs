using MediatR;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.Accounts.Commands.DeleteAccount
{
    public class DeleteAccountCommandHandler : IRequestHandler<DeleteAccountCommand>
    {
        private readonly IUnitOfWork _unitOfWork;

        public DeleteAccountCommandHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task Handle(DeleteAccountCommand request, CancellationToken cancellationToken)
        {
            var account = await _unitOfWork.Accounts.GetByIdAsync(request.Id);

            if (account == null)
            {
                throw new NotFoundException(nameof(Account), request.Id);
            }

            _unitOfWork.Accounts.Remove(account);
            await _unitOfWork.CompleteAsync();
        }
    }
}
