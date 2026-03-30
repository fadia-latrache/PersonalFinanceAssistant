using MediatR;
using PersonalFinanceAssistant.Application.Analytics.Dtos;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Enums;
using PersonalFinanceAssistant.Domain.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Analytics.Queries
{
    public class GetMonthlySpendingSummaryQueryHandler : IRequestHandler<GetMonthlySpendingSummaryQuery,
 List<MonthlySpendingSummaryDto>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ICurrentUserService _currentUserService;
        public GetMonthlySpendingSummaryQueryHandler(IUnitOfWork unitOfWork, ICurrentUserService
        currentUserService)
        {
            _unitOfWork = unitOfWork;
            _currentUserService = currentUserService;
        }
        public async Task<List<MonthlySpendingSummaryDto>> Handle(GetMonthlySpendingSummaryQuery request,
        CancellationToken cancellationToken)
        {

            if (string.IsNullOrEmpty(_currentUserService.UserId))
            {
                throw new UnauthorizedAccessException("User is not authenticated.");
            }
            // Use request.UserId directly
            var userId = request.UserId;
            // Get all transactions for the user within the specified month and year
            var transactions = await _unitOfWork.Transactions.FindAsync(
            t => t.Account.UserId == userId &&
            t.Date.Year == request.Year &&
            t.Date.Month == request.Month &&
            t.Type == TransactionType.Expense
            );
            // Group by category and sum the amounts
            var summary = transactions
            .GroupBy(t => t.CategoryId)
            .Select(g => new MonthlySpendingSummaryDto
            {
                // We need to fetch category name separately or eager load it
                CategoryName = _unitOfWork.TransactionCategories.GetByIdAsync(g.Key).Result?.Name ??
            "Unknown",
                TotalAmount = g.Sum(t => t.Amount)
            })
            .ToList();
            return summary;
        }
    }

}
