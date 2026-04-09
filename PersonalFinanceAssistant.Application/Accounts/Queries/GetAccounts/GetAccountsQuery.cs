using MediatR;
using PersonalFinanceAssistant.Application.Accounts.Dtos;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Accounts.Queries.GetAccounts
{
    public record GetAccountsQuery : IRequest<List<AccountDto>>;
    public class AccountDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public AccountType Type { get; set; }
        public decimal Balance { get; set; }
        public string Currency { get; set; } = "QAR";
    }

}
