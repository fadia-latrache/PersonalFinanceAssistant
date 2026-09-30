import React, { useEffect, useState } from 'react';
import {
  Bot,
  Sparkles,
  Send,
  HelpCircle,
  Lightbulb,
  CheckCircle,
  BrainCircuit,
  MessageSquare,
  FileSpreadsheet,
} from 'lucide-react';
import { accountsService, aiService, transactionsService } from '../../services/api';
import { AccountDto, TransactionDto, TransactionType } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';

export const AIAssistantPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'advice' | 'summary'>('advice');
  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [isLoadingContext, setIsLoadingContext] = useState(true);

  // Advisory State
  const [financialSummary, setFinancialSummary] = useState('');
  const [userGoals, setUserGoals] = useState('');
  const [adviceResult, setAdviceResult] = useState('');
  const [isGeneratingAdvice, setIsGeneratingAdvice] = useState(false);

  // Spending Summarizer State
  const [spendingDataInput, setSpendingDataInput] = useState('');
  const [spendingSummaryResult, setSpendingSummaryResult] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);

  useEffect(() => {
    loadUserFinancialContext();
  }, []);

  const loadUserFinancialContext = async () => {
    setIsLoadingContext(true);
    try {
      const accs = await accountsService.getAll();
      setAccounts(accs);

      if (accs.length > 0) {
        const txPromises = accs.map((a) => transactionsService.getByAccount(a.id));
        const txResults = await Promise.all(txPromises);
        const allTx = txResults.flat();
        setTransactions(allTx);

        // Prepare default financial summary
        const totalNetWorth = accs.reduce((acc, curr) => acc + curr.balance, 0);
        const expenses = allTx
          .filter((t) => t.type === TransactionType.Expense)
          .reduce((acc, curr) => acc + curr.amount, 0);
        const income = allTx
          .filter((t) => t.type === TransactionType.Income)
          .reduce((acc, curr) => acc + curr.amount, 0);

        const autoSummary = `Total Net Worth: $${totalNetWorth.toFixed(2)} across ${accs.length} accounts (${accs
          .map((a) => `${a.name}: $${a.balance}`)
          .join(', ')}). Total recorded income: $${income.toFixed(2)}, total recorded expenses: $${expenses.toFixed(2)}.`;
        setFinancialSummary(autoSummary);

        // Prepare spending data breakdown
        const spendingByCategory: Record<string, number> = {};
        allTx
          .filter((t) => t.type === TransactionType.Expense)
          .forEach((t) => {
            const cat = t.categoryName || 'General';
            spendingByCategory[cat] = (spendingByCategory[cat] || 0) + t.amount;
          });

        const spendingText = Object.entries(spendingByCategory)
          .map(([cat, amt]) => `${cat}: $${amt.toFixed(2)}`)
          .join('\n');
        setSpendingDataInput(
          spendingText || 'No expense transactions recorded yet. Add some transactions to get a full AI audit.'
        );
      } else {
        setFinancialSummary('No accounts registered yet. Total Net Worth: $0.00');
        setSpendingDataInput('No expenses recorded.');
      }
    } catch (err) {
      console.error('Failed to load user financial context', err);
    } finally {
      setIsLoadingContext(false);
    }
  };

  const handleGenerateAdvice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!financialSummary.trim() || !userGoals.trim()) return;
    setIsGeneratingAdvice(true);
    setAdviceResult('');
    try {
      const result = await aiService.generateAdvice(financialSummary, userGoals);
      setAdviceResult(result);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to generate financial advice from AI.');
    } finally {
      setIsGeneratingAdvice(false);
    }
  };

  const handleSummarizeSpending = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spendingDataInput.trim()) return;
    setIsSummarizing(true);
    setSpendingSummaryResult('');
    try {
      const result = await aiService.summarizeSpending(spendingDataInput);
      setSpendingSummaryResult(result);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to summarize spending from AI.');
    } finally {
      setIsSummarizing(false);
    }
  };

  const presetGoals = [
    'Build a 6-month emergency fund and reduce discretionary spending.',
    'Save $15,000 for a down payment in 2 years while investing in index funds.',
    'Pay off high-interest credit card debt using the avalanche method.',
    'Optimize my monthly savings rate to achieve 25% of total income.',
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden p-6 md:p-8 rounded-3xl bg-gradient-to-r from-indigo-950 via-purple-950/70 to-slate-900 border border-indigo-500/30 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="p-3.5 rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shadow-inner">
              <BrainCircuit className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold text-slate-100 tracking-tight">AI Financial Advisor</h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Powered by Llama / Ollama
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-300 mt-1 max-w-xl">
                Get personalized budgeting advice, automated spending summaries, and custom financial game plans.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-800 space-x-6">
        <button
          type="button"
          onClick={() => setActiveTab('advice')}
          className={`pb-3 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'advice'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Personal Financial Strategy & Advice</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('summary')}
          className={`pb-3 text-sm font-semibold flex items-center space-x-2 border-b-2 transition-all cursor-pointer ${
            activeTab === 'summary'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Spending Summarizer & Audit</span>
        </button>
      </div>

      {isLoadingContext ? (
        <LoadingSpinner size="lg" text="Analyzing financial context..." />
      ) : activeTab === 'advice' ? (
        /* ADVISORY TAB */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-5 shadow-xl">
            <div>
              <h2 className="text-base font-semibold text-slate-100">Financial Profile & Goals</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Our AI uses your accounts context and stated goals to produce tailored strategies.
              </p>
            </div>

            <form onSubmit={handleGenerateAdvice} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Your Financial Summary (Auto-populated)
                </label>
                <textarea
                  rows={3}
                  value={financialSummary}
                  onChange={(e) => setFinancialSummary(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-emerald-500 leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Your Financial Goals / Questions
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. How can I save $5,000 for emergency fund in 6 months?"
                  value={userGoals}
                  onChange={(e) => setUserGoals(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-emerald-500 placeholder-slate-500"
                />
              </div>

              {/* Goal Presets */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 font-medium">Quick Goal Presets:</span>
                <div className="flex flex-wrap gap-2">
                  {presetGoals.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setUserGoals(preset)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors text-left cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isGeneratingAdvice}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-emerald-950 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                {isGeneratingAdvice ? (
                  <span>Generating AI Strategy...</span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Financial Advice</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* AI Output Card */}
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between shadow-xl min-h-[350px]">
            <div>
              <div className="flex items-center space-x-2.5 mb-4">
                <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-slate-100">AI Recommendations</h3>
              </div>

              {isGeneratingAdvice ? (
                <LoadingSpinner size="md" text="Analyzing financial profile and building recommendations..." />
              ) : adviceResult ? (
                <div className="prose prose-invert max-w-none text-xs text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-950/40 p-5 rounded-2xl border border-slate-800 max-h-[480px] overflow-y-auto">
                  {adviceResult}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-3">
                  <Bot className="w-12 h-12 text-slate-700" />
                  <p className="text-xs max-w-xs">
                    Input your financial goals and click "Generate Financial Advice" to receive custom steps.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* SPENDING SUMMARIZER TAB */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-5 shadow-xl">
            <div>
              <h2 className="text-base font-semibold text-slate-100">Spending Data Input</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Review your aggregated category expenditures and generate an automated spending diagnosis.
              </p>
            </div>

            <form onSubmit={handleSummarizeSpending} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Category Spending Breakdown
                </label>
                <textarea
                  rows={8}
                  required
                  value={spendingDataInput}
                  onChange={(e) => setSpendingDataInput(e.target.value)}
                  placeholder="Food: $450&#10;Rent: $1200&#10;Utilities: $150"
                  className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500 leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={isSummarizing}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-950 transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                {isSummarizing ? (
                  <span>Summarizing Spending Habits...</span>
                ) : (
                  <>
                    <BrainCircuit className="w-4 h-4" />
                    <span>Summarize Spending & Habits</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between shadow-xl min-h-[350px]">
            <div>
              <div className="flex items-center space-x-2.5 mb-4">
                <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-semibold text-slate-100">AI Spending Analysis</h3>
              </div>

              {isSummarizing ? (
                <LoadingSpinner size="md" text="Evaluating your expense allocation..." />
              ) : spendingSummaryResult ? (
                <div className="prose prose-invert max-w-none text-xs text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-950/40 p-5 rounded-2xl border border-slate-800 max-h-[480px] overflow-y-auto">
                  {spendingSummaryResult}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-3">
                  <Bot className="w-12 h-12 text-slate-700" />
                  <p className="text-xs max-w-xs">
                    Click "Summarize Spending" to generate a detailed AI breakdown of your expense patterns.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
