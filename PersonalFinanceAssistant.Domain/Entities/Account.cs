using PersonalFinanceAssistant.Domain.Common;
using PersonalFinanceAssistant.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Text;
using System.Transactions;

namespace PersonalFinanceAssistant.Domain.Entities
{
    public class Account : BaseAuditableEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = default!;
        public string Name { get; set; } = string.Empty;
        public AccountType Type { get; set; }
        public decimal Balance { get; set; }
        public string Currency { get; set; } = "QAR"; 
        public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
    }

}
