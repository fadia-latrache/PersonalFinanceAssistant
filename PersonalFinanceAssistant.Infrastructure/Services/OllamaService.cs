using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Infrastructure.Services
{
    public class OllamaService : IOpenAIService
    {
        private readonly HttpClient _httpClient;
        private readonly string _ollamaBaseUrl;
        private readonly string _model = "llama3.1"; // Default model - ensure this is pulled in Ollama

        public OllamaService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            // Default to localhost:11434 (Ollama's default port)
            _ollamaBaseUrl = configuration["Ollama:BaseUrl"] ?? "http://localhost:11434";
            _httpClient.BaseAddress = new Uri(_ollamaBaseUrl);
            _httpClient.DefaultRequestHeaders.Accept.Add(new System.Net.Http.Headers.MediaTypeWithQualityHeaderValue("application/json"));
        }

        public async Task<string> GenerateFinancialAdviceAsync(string userFinancialSummary, string userGoals)
        {
            var prompt = $@"
                You are an expert senior financial advisor with 20+ years of experience helping individuals achieve their financial goals. 
                You are empathetic, realistic, and always provide **actionable, prioritized** advice.

                Financial Summary:
                {userFinancialSummary}
                
                User's Goals:
                {userGoals}
                
                Analyze the data step-by-step and respond in this exact structure:

                1. **Key Insights** (2-3 bullet points highlighting strengths, risks, and trends)
                2. **Goal Alignment** (how current habits support or hinder the goals)
                3. **Actionable Recommendations** (specific, measurable steps with estimated monthly impact where possible)
                4. **Potential Risks & Mitigations**
                5. **Next 30-Day Action Plan** (3 concrete next steps)

                Use clear, encouraging language. Never give generic advice. Base every recommendation on the provided data.";
            
            return await GetCompletionFromOllama(prompt);
        }

        public async Task<string> SummarizeSpendingAsync(string spendingData)
        {
            var prompt = $@"
            You are a professional financial analyst specializing in clear, insightful spending reports.

            Spending Data:
            {spendingData}
            
            Create a natural-language summary with this exact structure:

            • **Overall Picture** – total spent, average per period, trend direction
            • **Top 5 Categories** – name, amount, % of total, and month-over-month change
            • **Key Trends & Patterns** – what stands out (e.g., rising subscriptions, seasonal spikes)
            • **Red Flags / Opportunities** – 2-3 observations worth attention
            • **One Personalized Tip** – a single high-impact suggestion based on the data

            Use friendly, non-judgmental tone and keep the response concise but comprehensive.";
            
            return await GetCompletionFromOllama(prompt);
        }

        public async Task<string> ChatWithAssistantAsync(string userQuery, string conversationHistory)
        {
            var prompt = $@"
            You are a helpful, knowledgeable, and friendly AI Personal Finance Assistant. 
            You give practical, data-driven advice while staying concise and engaging.

            Previous conversation:
            {conversationHistory}
            
            Current user question:
            {userQuery}
            
            Respond using these guidelines:
            - Stay strictly in the role of a financial assistant (do not discuss unrelated topics).
            - If the question is vague, ask 1-2 clarifying questions.
            - Reference previous context when relevant.
            - Keep answers actionable and easy to understand.
            - End with an offer to dive deeper or run a specific analysis if appropriate.";
            
            return await GetCompletionFromOllama(prompt);
        }

        private async Task<string> GetCompletionFromOllama(string prompt)
        {
            try
            {
                var requestBody = new
                {
                    model = _model,
                    prompt = prompt,
                    stream = false,
                    temperature = 0.7,
                    num_predict = 500
                };

                var json = JsonConvert.SerializeObject(requestBody);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                var response = await _httpClient.PostAsync("/api/generate", content);
                
                if (!response.IsSuccessStatusCode)
                {
                    var errorContent = await response.Content.ReadAsStringAsync();
                    throw new HttpRequestException($"Ollama API error: {response.StatusCode} - {errorContent}");
                }

                var responseString = await response.Content.ReadAsStringAsync();
                dynamic? responseObject = JsonConvert.DeserializeObject(responseString);

                return responseObject?.response?.ToString() 
                    ?? "Sorry, I couldn't generate a response at this time.";
            }
            catch (HttpRequestException ex) when (ex.Message.Contains("Connection refused") || ex.Message.Contains("No connection"))
            {
                return "Error: Ollama is not running. Please ensure Ollama is installed and running on your machine. Start it with: ollama serve";
            }
            catch (Exception ex)
            {
                return $"Error generating response: {ex.Message}";
            }
        }
    }
}
