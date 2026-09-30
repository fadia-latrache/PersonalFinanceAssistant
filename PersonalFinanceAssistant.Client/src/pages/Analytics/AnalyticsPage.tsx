import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  Calendar,
  DollarSign,
  TrendingUp,
  AlertCircle,
  FileText,
  PieChart as PieIcon,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { analyticsService } from '../../services/api';
import { MonthlySpendingSummaryDto } from '../../types';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { StatCard } from '../../components/common/StatCard';

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f43f5e', '#3b82f6'];

const months = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
];

export const AnalyticsPage: React.FC = () => {
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(currentDate.getMonth() + 1);

  const [summaryData, setSummaryData] = useState<MonthlySpendingSummaryDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadMonthlySpending();
  }, [selectedYear, selectedMonth]);

  const loadMonthlySpending = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await analyticsService.getMonthlySpending(selectedYear, selectedMonth);
      setSummaryData(data || []);
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch monthly spending summary.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPdf = async () => {
    setIsExporting(true);
    try {
      const blob = await analyticsService.downloadMonthlySpendingPdf(selectedYear, selectedMonth);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `MonthlySpending_${selectedYear}_${selectedMonth}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert('Failed to generate PDF report from server.');
    } finally {
      setIsExporting(false);
    }
  };

  const totalMonthlySpend = summaryData.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const sortedCategories = [...summaryData].sort((a, b) => b.totalAmount - a.totalAmount);
  const highestCategory = sortedCategories[0];
  const averageCategorySpend = summaryData.length > 0 ? totalMonthlySpend / summaryData.length : 0;

  const chartData = summaryData.map((d) => ({
    name: d.categoryName,
    amount: d.totalAmount,
    value: d.totalAmount,
  }));

  const years = Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - 2 + i);

  return (
    <div className="space-y-6">
      {/* Header & Month/Year Selector */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Analytics & Reports</h1>
          <p className="text-sm text-slate-400 mt-1">
            Breakdown your monthly spending trends and export professional PDF statements.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Year selector */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          {/* Month selector */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          {/* Download PDF button */}
          <button
            onClick={handleExportPdf}
            disabled={isExporting || summaryData.length === 0}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-950 transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Generating PDF...' : 'Export PDF'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center space-x-3 text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatCard
          title="Total Monthly Spending"
          value={`$${totalMonthlySpend.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`For ${months.find((m) => m.value === selectedMonth)?.label} ${selectedYear}`}
          icon={DollarSign}
          colorScheme="rose"
        />
        <StatCard
          title="Top Expense Category"
          value={highestCategory ? highestCategory.categoryName : 'None'}
          subtitle={
            highestCategory
              ? `$${Number(highestCategory.totalAmount).toFixed(2)} (${(
                  (highestCategory.totalAmount / (totalMonthlySpend || 1)) *
                  100
                ).toFixed(0)}%)`
              : 'No expenses'
          }
          icon={TrendingUp}
          colorScheme="amber"
        />
        <StatCard
          title="Average per Category"
          value={`$${averageCategorySpend.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`Across ${summaryData.length} active categories`}
          icon={BarChart3}
          colorScheme="purple"
        />
      </div>

      {/* Visual Analytics */}
      {isLoading ? (
        <LoadingSpinner size="lg" text="Calculating monthly spending..." />
      ) : summaryData.length > 0 ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Chart */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-100 mb-1">Spending by Category ($)</h3>
                <p className="text-xs text-slate-400 mb-6">Bar comparison for this month</p>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="name"
                      stroke="#64748b"
                      fontSize={11}
                      tickLine={false}
                      angle={-25}
                      textAnchor="end"
                    />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '0.75rem',
                        color: '#f8fafc',
                        fontSize: '12px',
                      }}
                      formatter={(val: any) => [`$${Number(val).toFixed(2)}`, 'Total Spent']}
                    />
                    <Bar dataKey="amount" fill="#10b981" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Donut Chart */}
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-100 mb-1">Distribution Percentage</h3>
                <p className="text-xs text-slate-400 mb-4">Proportion of your monthly outflow</p>
              </div>

              <div className="h-72 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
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
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Breakdown Table */}
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-100">Category Breakdown Table</h3>
              <span className="text-xs text-slate-400">
                {months.find((m) => m.value === selectedMonth)?.label} {selectedYear}
              </span>
            </div>
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5 text-right">Amount</th>
                  <th className="px-6 py-3.5 text-right">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sortedCategories.map((item, idx) => {
                  const pct = totalMonthlySpend > 0 ? (item.totalAmount / totalMonthlySpend) * 100 : 0;
                  return (
                    <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-3.5 font-semibold text-slate-200">{item.categoryName}</td>
                      <td className="px-6 py-3.5 text-right font-bold text-slate-100">
                        ${Number(item.totalAmount).toFixed(2)}
                      </td>
                      <td className="px-6 py-3.5 text-right text-emerald-400 font-medium">
                        {pct.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="No Spending Recorded"
          description={`There are no expense transactions recorded for ${months.find((m) => m.value === selectedMonth)?.label} ${selectedYear}.`}
        />
      )}
    </div>
  );
};
