using MediatR;
using PersonalFinanceAssistant.Domain.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Transactions.Queries.GetAccountTransactions
{
    public class GetAccountTransactionsQueryHandler : IRequestHandler<GetAccountTransactionsQuery,
List<TransactionDto>>
    {
        private readonly IUnitOfWork _unitOfWork;
        public GetAccountTransactionsQueryHandler(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }
        public async Task<List<TransactionDto>> Handle(GetAccountTransactionsQuery request, CancellationToken
        cancellationToken)
        {
            var transactions = await _unitOfWork.Transactions.FindAsync(t => t.AccountId == request.AccountId);
            // In a real application, you would use AutoMapper here for more complex mapping
            // For simplicity, we'll do a manual mapping for now.
            var transactionDtos = new List<TransactionDto>();
            foreach (var transaction in transactions)
            {
                // Fetch account and category names for DTO
                var account = await _unitOfWork.Accounts.GetByIdAsync(transaction.AccountId);
                var category = await _unitOfWork.TransactionCategories.GetByIdAsync(transaction.CategoryId);
                transactionDtos.Add(new TransactionDto
                {
                    Id = transaction.Id,
                    AccountId = transaction.AccountId,
                    AccountName = account?.Name ?? "Unknown Account",
                    CategoryId = transaction.CategoryId,
                    CategoryName = category?.Name ?? "Unknown Category",
                    Amount = transaction.Amount,
                    Type = transaction.Type,
                    Date = transaction.Date,
                    Description = transaction.Description,
                    Notes = transaction.Notes
                });
            }
            return transactionDtos;
        }
    }

}
