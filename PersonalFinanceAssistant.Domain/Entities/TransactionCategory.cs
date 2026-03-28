using PersonalFinanceAssistant.Domain.Common;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Domain.Entities
{
    public class TransactionCategory : BaseAuditableEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = default!;
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        // Navigation properties
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
        public ICollection<Budget> Budgets { get; set; } = new List<Budget>();
    }
}
