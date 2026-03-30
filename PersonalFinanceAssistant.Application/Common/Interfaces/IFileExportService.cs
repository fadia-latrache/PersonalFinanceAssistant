using PersonalFinanceAssistant.Application.Analytics.Dtos;
using PersonalFinanceAssistant.Application.Analytics.Queries;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Common.Interfaces
{
    public interface IFileExportService
    {
        Task<byte[]> ExportMonthlySpendingToCsvAsync(List<MonthlySpendingSummaryDto> data);
        Task<byte[]> ExportMonthlySpendingToPdfAsync(List<MonthlySpendingSummaryDto> data, int year, int month);
    }
}
