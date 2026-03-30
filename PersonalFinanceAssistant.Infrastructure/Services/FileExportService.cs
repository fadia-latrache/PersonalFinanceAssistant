using CsvHelper;
using PersonalFinanceAssistant.Application.Analytics.Dtos;
using PersonalFinanceAssistant.Application.Analytics.Queries;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace PersonalFinanceAssistant.Infrastructure.Services
{
    public class FileExportService : IFileExportService
    {
        public async Task<byte[]> ExportMonthlySpendingToCsvAsync(List<MonthlySpendingSummaryDto> data)
        {
            using (var memoryStream = new MemoryStream())
            using (var streamWriter = new StreamWriter(memoryStream, Encoding.UTF8))
            using (var csvWriter = new CsvWriter(streamWriter, CultureInfo.InvariantCulture))
            {
                await csvWriter.WriteRecordsAsync(data);
                await streamWriter.FlushAsync();
                return memoryStream.ToArray();
            }
        }
        public async Task<byte[]> ExportMonthlySpendingToPdfAsync(List<MonthlySpendingSummaryDto> data, int year,
        int month)
        {
            QuestPDF.Settings.License = LicenseType.Community;
            var document = QuestPDF.Fluent.Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(2, Unit.Centimetre);
                    page.PageColor(Colors.White);
                    page.DefaultTextStyle(x => x.FontSize(12));
                    page.Header()
                    .Text($"Monthly Spending Summary -{ CultureInfo.CurrentCulture.DateTimeFormat.GetMonthName(month)}{ year} ")
                .SemiBold().FontSize(24).AlignCenter();
                    page.Content()
                    .PaddingVertical(1, Unit.Centimetre)
                    .Column(column =>
                    {
                        column.Spacing(5);
                        column.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.RelativeColumn(3);
                                columns.RelativeColumn(1);
                            });

                            table.Header(header =>
                            {
                                header.Cell().Element(HeaderCellStyle).Text("Category");
                                header.Cell().Element(HeaderCellStyle).AlignRight().Text("Amount");
                            });

                            foreach (var item in data)
                            {
                                table.Cell().Element(RowCellStyle).Text(item.CategoryName);
                                table.Cell().Element(RowCellStyle).AlignRight().Text($"{item.TotalAmount:C}");
                            }

                            static IContainer HeaderCellStyle(IContainer container) =>
                                container.BorderBottom(1).BorderColor(Colors.Black).PaddingVertical(5);

                            static IContainer RowCellStyle(IContainer container) =>
                                container.BorderBottom(1).BorderColor(Colors.Grey.Lighten2).PaddingVertical(5);
                        });
                        column.Item().PaddingTop(1, Unit.Centimetre).AlignRight()
                        .Text($"Total Expenses: {data.Sum(d => d.TotalAmount):C}")
                        .SemiBold().FontSize(14);
                    });
                    page.Footer()
                    .AlignCenter()
                    .Text(x =>
                    {
                        x.Span("Page ");
                        x.CurrentPageNumber();
                        x.Span(" of ");
                        x.TotalPages();
                    });
                });
            });
            using (var stream = new MemoryStream())
            {
                document.GeneratePdf(stream);
                return await Task.FromResult(stream.ToArray());
            }
        }
    }
}
