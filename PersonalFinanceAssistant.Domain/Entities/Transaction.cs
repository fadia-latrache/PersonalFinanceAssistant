using PersonalFinanceAssistant.Domain.Common;
using PersonalFinanceAssistant.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Domain.Entities
{
    public class Transaction : BaseAuditableEntity
    {
        public int AccountId { get; set; }
        public Account Account { get; set; } = default!;
        public int CategoryId { get; set; }
        public TransactionCategory Category { get; set; } = default!;
        public decimal Amount { get; set; }
        public TransactionType Type { get; set; }
        public DateTime Date { get; set; }
        public string Description { get; set; } = string.Empty;
        public string? Notes { get; set; }
    }
}
