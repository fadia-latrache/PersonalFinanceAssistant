using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Common.Interfaces
{
    public interface IAuthService
    {
        Task<(bool Success, string Token, string Message)> RegisterAsync(string username, string email, string
        password);
        Task<(bool Success, string Token, string Message)> LoginAsync(string username, string password);
    }

}
