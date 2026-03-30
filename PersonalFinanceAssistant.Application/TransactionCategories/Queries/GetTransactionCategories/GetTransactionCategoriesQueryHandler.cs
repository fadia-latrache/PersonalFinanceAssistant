using AutoMapper;
using MediatR;
using Microsoft.EntityFrameworkCore;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Application.TransactionCategories.Dtos;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;
using System.Linq;
namespace PersonalFinanceAssistant.Application.TransactionCategories.Queries.GetTransactionCategories
{
    public class GetTransactionCategoriesQueryHandler : IRequestHandler<GetTransactionCategoriesQuery, List<TransactionCategoryDto>>
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly ICurrentUserService _currentUserService;

        public GetTransactionCategoriesQueryHandler(IUnitOfWork unitOfWork, IMapper mapper, ICurrentUserService currentUserService)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _currentUserService = currentUserService;
        }

        public async Task<List<TransactionCategoryDto>> Handle(GetTransactionCategoriesQuery request, CancellationToken cancellationToken)
        {
            // ensure we have an int user id
            var userIdString = _currentUserService.UserId?.ToString();
            if (!int.TryParse(userIdString, out var userId))
            {
                // parsing failed; return empty result (or throw / handle as appropriate)
                return new List<TransactionCategoryDto>();
            }

            var categories = (await _unitOfWork.TransactionCategories
     .FindAsync(tc => tc.UserId == userId))
     .ToList();

            return _mapper.Map<List<TransactionCategoryDto>>(categories);
        }
    }
}
