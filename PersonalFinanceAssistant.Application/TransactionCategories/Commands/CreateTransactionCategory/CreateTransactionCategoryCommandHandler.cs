using MediatR;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;
using PersonalFinanceAssistant.Application.Common.Interfaces;

using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.TransactionCategories.Commands.CreateTransactionCategory
{
    public class CreateTransactionCategoryCommandHandler : IRequestHandler<CreateTransactionCategoryCommand, int>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICurrentUserService _currentUserService;
        public CreateTransactionCategoryCommandHandler(IUnitOfWork unitOfWork, ICurrentUserService
        currentUserService)
        {
            _unitOfWork = unitOfWork;
            _currentUserService = currentUserService;
        }
        public async Task<int> Handle(CreateTransactionCategoryCommand request, CancellationToken
        cancellationToken)
        {
            if (string.IsNullOrEmpty(_currentUserService.UserId))
            {
                throw new UnauthorizedAccessException("User is not authenticated.");
            }
            var category = new TransactionCategory
            {
                UserId = int.Parse(_currentUserService.UserId),
                Name = request.Name,
                Description = request.Description,
                Created = DateTime.UtcNow,
                CreatedBy = _currentUserService.UserId
            };
            await _unitOfWork.TransactionCategories.AddAsync(category);
            await _unitOfWork.CompleteAsync();
            return category.Id;
        }

    }
}
