using MediatR;
using PersonalFinanceAssistant.Domain.Enums;

namespace PersonalFinanceAssistant.Application.Accounts.Commands.UpdateAccount
{
    public record UpdateAccountCommand : IRequest
    {
        public int Id { get; init; }
        public string Name { get; init; } = string.Empty;
        public AccountType Type { get; init; }
        public decimal Balance { get; init; }
        public string Currency { get; init; } = string.Empty;
    }
}
