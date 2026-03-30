using PersonalFinanceAssistant.Application.Common.Mappings;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Enums;

namespace PersonalFinanceAssistant.Application.Accounts.Dtos
{
    public class AccountDto : IMapFrom<Account>
    {
        public int Id { get; init; }
        public int UserId { get; init; }
        public string Name { get; init; } = string.Empty;
        public AccountType Type { get; init; }
        public decimal Balance { get; init; }
        public string Currency { get; init; } = string.Empty;
    }
}
