using MediatR;
using PersonalFinanceAssistant.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Accounts.Commands.CreateAccount
{

    public record CreateAccountCommand : IRequest<int>
    {
        public string Name { get; init; } = string.Empty;
        public AccountType Type { get; init; }
        public decimal InitialBalance { get; init; }
        public string Currency { get; init; } = "USD";
    }
}
