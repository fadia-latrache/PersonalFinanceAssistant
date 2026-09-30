import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PieChart as PieIcon,
  Plus,
  ArrowRight,
  Bot,
  AlertCircle,
  Receipt,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { StatCard } from '../../components/common/StatCard';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Badge } from '../../components/common/Badge';
import {
  accountsService,
  budgetsService,
  categoriesService,
  transactionsService,
  aiService,
} from '../../services/api';
import {
  AccountDto,
  BudgetDto,
  TransactionCategoryDto,
  TransactionDto,
  TransactionType,
} from '../../types';

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f43f5e'];

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [categories, setCategories] = useState<TransactionCategoryDto[]>([]);
  const [budgets, setBudgets] = useState<BudgetDto[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<TransactionDto[]>([]);
  const [aiTip, setAiTip] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [accs, cats, bdgs] = await Promise.all([
        accountsService.getAll(),
        categoriesService.getAll(),
        budgetsService.getAll(),
      ]);

      setAccounts(accs);
      setCategories(cats);
      setBudgets(bdgs);

      // Fetch transactions for all accounts
      if (accs.length > 0) {
        const txPromises = accs.map((a) => transactionsService.getByAccount(a.id));
        const txResults = await Promise.all(txPromises);
        const allTx = txResults.flat().sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        );
        setRecentTransactions(allTx);
      }
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateQuickAiTip = async () => {
    if (recentTransactions.length === 0) return;
    setIsAiLoading(true);
    try {
      const summary = `User has ${accounts.length} accounts with total balance ${totalNetWorth}. Recent transactions: ${recentTransactions
        .slice(0, 5)
        .map((t) => `${t.description}: $${t.amount} (${t.type === TransactionType.Income ? 'Income' : 'Expense'})`)
        .join(', ')}`;
      const tip = await aiService.generateAdvice(summary, 'Provide a 1-sentence quick personal finance tip for this user.');
      setAiTip(tip);
    } catch (err) {
      setAiTip('Tip: Keep track of your recurring expenses to maximize your monthly savings rate.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const totalNetWorth = accounts.reduce((acc, curr) => acc + curr.balance, 0);

  const totalIncome = recentTransactions
    .filter((t) => t.type === TransactionType.Income)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalExpenses = recentTransactions
    .filter((t) => t.type === TransactionType.Expense)
    .reduce((acc, curr) => acc + curr.amount, 0);

  // Group spending by category for the chart
  const categorySpendingMap: Record<string, number> = {};
  recentTransactions
    .filter((t) => t.type === TransactionType.Expense)
    .forEach((t) => {
      const cat = t.categoryName || 'Uncategorized';
      categorySpendingMap[cat] = (categorySpendingMap[cat] || 0) + t.amount;
    });

  const chartData = Object.entries(categorySpendingMap).map(([name, value]) => ({
    name,
    value,
  }));

  if (isLoading) {
    return <LoadingSpinner size="lg" text="Loading dashboard analytics..." />;
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Financial Overview</h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time balance, spending metrics, and smart insights.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/accounts?add=true')}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all cursor-pointer"
          >
            <Wallet className="w-4 h-4" />
            <span>Add Account</span>
          </button>
          <button
            onClick={() => navigate('/transactions?add=true')}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Quick AI Tip / Assistant Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-slate-900 border border-indigo-500/30 p-5 backdrop-blur-md shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-200">AI Financial Advisor</h2>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                {aiTip ? (
                  aiTip
                ) : (
                  "Ready to analyze your spending trends and optimize your budget strategy."
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2 shrink-0">
            {!aiTip && (
              <button
                onClick={generateQuickAiTip}
                disabled={isAiLoading || recentTransactions.length === 0}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-all shadow-md cursor-pointer disabled:opacity-50"
              >
                {isAiLoading ? 'Analyzing...' : 'Get Quick Insight'}
              </button>
            )}
            <button
              onClick={() => navigate('/ai-assistant')}
              className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-all flex items-center space-x-1 cursor-pointer"
            >
              <span>Full Advisor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Net Worth"
          value={`$${totalNetWorth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`${accounts.length} Active Accounts`}
          icon={Wallet}
          colorScheme="emerald"
        />
        <StatCard
          title="Total Inflow"
          value={`$${totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle="Recorded Income"
          icon={TrendingUp}
          colorScheme="blue"
        />
        <StatCard
          title="Total Outflow"
          value={`$${totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle="Recorded Expenses"
          icon={TrendingDown}
          colorScheme="rose"
        />
        <StatCard
          title="Active Budgets"
          value={budgets.length}
          subtitle={`${categories.length} Total Categories`}
          icon={PieIcon}
          colorScheme="purple"
        />
      </div>

      {/* Charts & Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Spending by Category Chart */}
        <div className="lg:col-span-1 rounded-2xl bg-slate-900/60 border border-slate-800 p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-100 mb-1">Expenses by Category</h3>
            <p className="text-xs text-slate-400 mb-4">Distribution of recent expense records</p>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '0.75rem',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(val: any) => [`$${Number(val).toFixed(2)}`, 'Spent']}
                  />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(val: string) => (
                      <span className="text-xs text-slate-300 font-medium">{val}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-slate-500 flex flex-col items-center">
                <AlertCircle className="w-8 h-8 text-slate-600 mb-2" />
                No expense transactions recorded yet
              </div>
            )}
          </div>
        </div>

        {/* Recent Transactions List */}
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/60 border border-slate-800 p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Recent Transactions</h3>
              <p className="text-xs text-slate-400">Latest financial activities across your accounts</p>
            </div>
            <button
              onClick={() => navigate('/transactions')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center space-x-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentTransactions.length > 0 ? (
            <div className="divide-y divide-slate-800/80 overflow-y-auto max-h-80">
              {recentTransactions.slice(0, 6).map((tx) => (
                <div
                  key={tx.id}
                  className="py-3.5 flex items-center justify-between hover:bg-slate-800/30 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center space-x-3.5 overflow-hidden">
                    <div
                      className={`p-2.5 rounded-xl shrink-0 ${
                        tx.type === TransactionType.Income
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      <Receipt className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <p className="text-sm font-semibold text-slate-200 truncate">{tx.description}</p>
                      <div className="flex items-center space-x-2 text-[11px] text-slate-400">
                        <span>{tx.accountName}</span>
                        <span>•</span>
                        <span>{tx.categoryName}</span>
                        <span>•</span>
                        <span>{new Date(tx.date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-sm font-bold ${
                        tx.type === TransactionType.Income ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {tx.type === TransactionType.Income ? '+' : '-'}$
                      {Number(tx.amount).toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Receipt}
              title="No Transactions"
              description="Record your first income or expense to see activity here."
              actionText="Add Transaction"
              onAction={() => navigate('/transactions?add=true')}
            />
          )}
        </div>
      </div>

      {/* Budgets Tracker Overview */}
      {budgets.length > 0 && (
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-semibold text-slate-100">Budgets Progress</h3>
              <p className="text-xs text-slate-400">Monitor spending against your defined monthly limits</p>
            </div>
            <button
              onClick={() => navigate('/budgets')}
              className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center space-x-1 cursor-pointer"
            >
              <span>Manage Budgets</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {budgets.map((b) => {
              const spent = recentTransactions
                .filter(
                  (t) =>
                    t.categoryId === b.categoryId &&
                    t.type === TransactionType.Expense &&
                    new Date(t.date) >= new Date(b.startDate) &&
                    new Date(t.date) <= new Date(b.endDate)
                )
                .reduce((acc, curr) => acc + curr.amount, 0);

              const percent = Math.min(Math.round((spent / b.amount) * 100), 100);
              const isOver = spent > b.amount;

              return (
                <div
                  key={b.id}
                  className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-200">{b.categoryName}</span>
                    <Badge variant={isOver ? 'rose' : percent > 80 ? 'amber' : 'emerald'}>
                      {isOver ? 'Over Budget' : `${percent}%`}
                    </Badge>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isOver
                          ? 'bg-rose-500'
                          : percent > 80
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>${spent.toFixed(2)} spent</span>
                    <span>Limit: ${b.amount.toFixed(2)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
