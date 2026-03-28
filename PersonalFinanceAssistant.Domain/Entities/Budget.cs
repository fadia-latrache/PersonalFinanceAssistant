using PersonalFinanceAssistant.Domain.Common;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Domain.Entities
{
    public class Budget : BaseAuditableEntity
    {
        public int UserId { get; set; }
        public User User { get; set; } = default!;
        public int CategoryId { get; set; }
        public TransactionCategory Category { get; set; } = default!;
        public decimal Amount { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime endDate { get; set; }
        public string? Notes { get; set; }
    }
}
