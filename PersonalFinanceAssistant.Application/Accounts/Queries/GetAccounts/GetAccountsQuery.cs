using MediatR;
using PersonalFinanceAssistant.Application.Accounts.Dtos;
using PersonalFinanceAssistant.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Accounts.Queries.GetAccounts
{
    public record GetAccountsQuery : IRequest<List<AccountDto>>;
}
