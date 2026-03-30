using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Common.Interfaces
{
    public interface ICurrentUserService
    {
        string? UserId { get; }

        string? UserRole { get; }
    }
}
