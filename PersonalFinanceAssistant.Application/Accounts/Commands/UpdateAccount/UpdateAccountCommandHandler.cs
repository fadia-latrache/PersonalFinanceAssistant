using MediatR;
using PersonalFinanceAssistant.Application.Common.Exceptions;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;

namespace PersonalFinanceAssistant.Application.Accounts.Commands.UpdateAccount
{
    public class UpdateAccountCommandHandler : IRequestHandler<UpdateAccountCommand>
    {
        private readonly IUnitOfWork _unitOfWork;

        public UpdateAccountCommandHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task Handle(UpdateAccountCommand request, CancellationToken cancellationToken)
        {
            var account = await _unitOfWork.Accounts.GetByIdAsync(request.Id);

            if (account == null)
            {
                throw new NotFoundException(nameof(Account), request.Id);
            }

            account.Name = request.Name;
            account.Type = request.Type;
            account.Balance = request.Balance;
            account.Currency = request.Currency;

            _unitOfWork.Accounts.Update(account);
            await _unitOfWork.CompleteAsync();
        }
    }
}
