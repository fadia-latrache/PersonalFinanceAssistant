using MediatR;

namespace PersonalFinanceAssistant.Application.Accounts.Commands.DeleteAccount
{
    public record DeleteAccountCommand(int Id) : IRequest;
}
