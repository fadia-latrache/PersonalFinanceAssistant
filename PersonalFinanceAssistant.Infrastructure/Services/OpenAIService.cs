using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Net.Http.Headers;
using System.Text;
using static System.Net.Mime.MediaTypeNames;

namespace PersonalFinanceAssistant.Infrastructure.Services
{
    public class OpenAIService : IOpenAIService
    {
        private readonly HttpClient _httpClient;
        private readonly string _apiKey;
        private readonly string _model = "gpt-4o"; 
        public OpenAIService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _apiKey = configuration["OpenAI:ApiKey"] ?? throw new ArgumentNullException("OpenAI API Key not found.");
            _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", _apiKey);
            _httpClient.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        }
        public async Task<string> GenerateFinancialAdviceAsync(string userFinancialSummary, string userGoals)
        {
            var prompt = $@"
                You are an expert senior financial advisor with 20+ years of experience helping individuals achieve their financial goals. 
                You are empathetic, realistic, and always provide **actionable, prioritized** advice.

                Financial Summary:
                {userFinancialSummary}
                textUser's Goals:
                {userGoals}
                textAnalyze the data step-by-step and respond in this exact structure:

                1. **Key Insights** (2-3 bullet points highlighting strengths, risks, and trends)
                2. **Goal Alignment** (how current habits support or hinder the goals)
                3. **Actionable Recommendations** (specific, measurable steps with estimated monthly impact where possible)
                4. **Potential Risks & Mitigations**
                5. **Next 30-Day Action Plan** (3 concrete next steps)

                Use clear, encouraging language. Never give generic advice. Base every recommendation on the provided data.";
            return await GetCompletionFromOpenAI(prompt);
        }
        public async Task<string> SummarizeSpendingAsync(string spendingData)
        {
            var prompt = $@"
            You are a professional financial analyst specializing in clear, insightful spending reports.

            Spending Data:
            {spendingData}
            textCreate a natural-language summary with this exact structure:

            • **Overall Picture** – total spent, average per period, trend direction
            • **Top 5 Categories** – name, amount, % of total, and month-over-month change
            • **Key Trends & Patterns** – what stands out (e.g., rising subscriptions, seasonal spikes)
            • **Red Flags / Opportunities** – 2-3 observations worth attention
            • **One Personalized Tip** – a single high-impact suggestion based on the data

            Use friendly, non-judgmental tone and keep the response concise but comprehensive."; 
            return await GetCompletionFromOpenAI(prompt);
                    }
        public async Task<string> ChatWithAssistantAsync(string userQuery, string conversationHistory)
        {
            var prompt = $@"
            You are a helpful, knowledgeable, and friendly AI Personal Finance Assistant. 
            You give practical, data-driven advice while staying concise and engaging.

            Previous conversation:
            {conversationHistory}
            textCurrent user question:
            {userQuery}
            textRespond using these guidelines:
            - Stay strictly in the role of a financial assistant (do not discuss unrelated topics).
            - If the question is vague, ask 1-2 clarifying questions.
            - Reference previous context when relevant.
            - Keep answers actionable and easy to understand.
            - End with an offer to dive deeper or run a specific analysis if appropriate."; 
            return await GetCompletionFromOpenAI(prompt);

        }
        private async Task<string> GetCompletionFromOpenAI(string prompt)
        {
            var requestBody = new
            {
                model = _model,
                messages = new[]
            {
            new { role = "system", content = "You are a highly knowledgeable and helpful AI financial assistant." },
            new { role = "user", content = prompt }
            },
            temperature = 0.7,
            max_tokens = 500,
            response_format = new { type = "text" }
            };
            var json = JsonConvert.SerializeObject(requestBody);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync("https://api.openai.com/v1/chat/completions", content);
            response.EnsureSuccessStatusCode();

            var responseString = await response.Content.ReadAsStringAsync();
            dynamic? responseObject = JsonConvert.DeserializeObject(responseString);

            return responseObject?.choices[0]?.message?.content?.ToString()
                ?? "Sorry, I couldn't generate a response at this time.";
        }
    }
}
