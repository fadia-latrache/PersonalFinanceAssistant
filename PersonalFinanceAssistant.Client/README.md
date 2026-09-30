# Personal Finance Assistant - React Frontend

A modern, responsive React + TypeScript frontend for the **Personal Finance Assistant** application, built with Tailwind CSS, Lucide Icons, and Recharts.

---

## 🚀 Features

- **Dashboard**: Financial health overview with net worth calculation, spending breakdown charts, recent transactions stream, and quick AI insights.
- **Accounts**: Manage checking, savings, credit cards, investments, and cash wallets with real-time balance calculations.
- **Transactions**: Record and filter income and expenses by account, category, and date with live search.
- **Budgets**: Visual monthly budget planner with progress bars and over-budget warnings.
- **Categories**: Custom classification tags for fine-grained expense tracking.
- **Analytics & Reports**: Monthly spending analytics with interactive Bar and Donut charts, plus direct 1-click PDF download generated from the backend.
- **AI Financial Advisor**: Integrated with the backend AI service (Ollama / Llama) to provide customized financial strategies and automated spending habits audits.
- **JWT Authentication**: Full login and registration workflow with token persistence and protected routes.

---

## 🛠️ Getting Started

### 1. Run the Backend API
Make sure PostgreSQL and Ollama are running, then start the .NET API:
```bash
dotnet run --project PersonalFinanceAssistant.Api
```
The API runs at `http://localhost:5113` / `https://localhost:7213`.

### 2. Run the React Frontend
In a new terminal:
```bash
cd PersonalFinanceAssistant.Client
npm run dev
```
Open your browser at `http://localhost:5173`.
