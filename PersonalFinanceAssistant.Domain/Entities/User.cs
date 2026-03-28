using PersonalFinanceAssistant.Domain.Common;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Domain.Entities
{
    public class User : BaseAuditableEntity
    {
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public byte[] PasswordHash { get; set; } = Array.Empty<byte>();
        public byte[] PasswordSalt { get; set; } = Array.Empty<byte>();
        public string Role { get; set; } = "User"; // Default role
        public string CurrencyPreference { get; set; } = "USD"; // Default to USD
                                                                // Navigation properties
        public ICollection<Account> Accounts { get; set; } = new List<Account>();
        public ICollection<Budget> Budgets { get; set; } = new List<Budget>();
        public ICollection<TransactionCategory> TransactionCategories { get; set; } = new
        List<TransactionCategory>();
    }
}
