using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Analytics.Dtos
{
    public class MonthlySpendingSummaryDto
    {
        public string CategoryName { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
    }
}
