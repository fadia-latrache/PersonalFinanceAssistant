using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Common.Exceptions
{
    // NotFoundException.cs
    public class NotFoundException : Exception
    {
        public NotFoundException(string entityName, object? key)
            : base($"{entityName} with id '{key}' was not found.")
        {
        }

        public NotFoundException(string message)
            : base(message)
        {
        }

        public NotFoundException(string message, Exception innerException)
            : base(message, innerException)
        {
        }
    }
}
