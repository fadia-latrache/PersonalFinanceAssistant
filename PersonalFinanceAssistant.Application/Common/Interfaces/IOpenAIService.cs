using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Common.Interfaces
{
    public interface IOpenAIService
    {
        Task<string> GenerateFinancialAdviceAsync(string userFinancialSummary, string userGoals);
        Task<string> SummarizeSpendingAsync(string spendingData);
        Task<string> ChatWithAssistantAsync(string userQuery, string conversationHistory);
    }
}
