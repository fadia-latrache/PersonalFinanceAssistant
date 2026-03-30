using MediatR;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Accounts.Commands.CreateAccount
{
    public class CreateAccountCommandHandler : IRequestHandler<CreateAccountCommand, int>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICurrentUserService _currentUserService;
        public CreateAccountCommandHandler(IUnitOfWork unitOfWork, ICurrentUserService currentUserService)
        {
            _unitOfWork = unitOfWork;
            _currentUserService = currentUserService;
        }
        public async Task<int> Handle(CreateAccountCommand request, CancellationToken cancellationToken)
        {
            if (string.IsNullOrEmpty(_currentUserService.UserId))
            {
                throw new UnauthorizedAccessException("User is not authenticated.");
            }
            var account = new Account
            {
                UserId = int.Parse(_currentUserService.UserId),
                Name = request.Name,
                Type = request.Type,
                Balance = request.InitialBalance,
                Currency = request.Currency,
                Created = DateTime.UtcNow,
                CreatedBy = _currentUserService.UserId
            };
            await _unitOfWork.Accounts.AddAsync(account);
            await _unitOfWork.CompleteAsync();
            return account.Id;
        }
    }
}
