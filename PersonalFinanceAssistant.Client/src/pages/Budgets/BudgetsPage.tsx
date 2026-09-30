import React, { useEffect, useState } from 'react';
import {
  PieChart,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import {
  accountsService,
  budgetsService,
  categoriesService,
  transactionsService,
} from '../../services/api';
import {
  BudgetDto,
  TransactionCategoryDto,
  TransactionDto,
  TransactionType,
} from '../../types';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Badge } from '../../components/common/Badge';

export const BudgetsPage: React.FC = () => {
  const [budgets, setBudgets] = useState<BudgetDto[]>([]);
  const [categories, setCategories] = useState<TransactionCategoryDto[]>([]);
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetDto | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Form State
  const [formCategoryId, setFormCategoryId] = useState<number>(0);
  const [formAmount, setFormAmount] = useState<number>(0);
  const [formStartDate, setFormStartDate] = useState<string>(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  );
  const [formEndDate, setFormEndDate] = useState<string>(
    new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0]
  );
  const [formNotes, setFormNotes] = useState('');

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [bdgs, cats, accs] = await Promise.all([
        budgetsService.getAll(),
        categoriesService.getAll(),
        accountsService.getAll(),
      ]);
      setBudgets(bdgs);
      setCategories(cats);

      if (accs.length > 0) {
        const txPromises = accs.map((a) => transactionsService.getByAccount(a.id));
        const txResults = await Promise.all(txPromises);
        setTransactions(txResults.flat());
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load budgets.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingBudget(null);
    setFormCategoryId(categories[0]?.id || 0);
    setFormAmount(0);
    setFormStartDate(
      new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
    );
    setFormEndDate(
      new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0]
    );
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (b: BudgetDto) => {
    setEditingBudget(b);
    setFormCategoryId(b.categoryId);
    setFormAmount(b.amount);
    setFormStartDate(new Date(b.startDate).toISOString().split('T')[0]);
    setFormEndDate(new Date(b.endDate).toISOString().split('T')[0]);
    setFormNotes(b.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCategoryId) {
      alert('Please select a category for this budget.');
      return;
    }
    setIsSubmitting(true);
    try {
      if (editingBudget) {
        await budgetsService.update(editingBudget.id, {
          id: editingBudget.id,
          categoryId: formCategoryId,
          amount: Number(formAmount),
          startDate: new Date(formStartDate).toISOString(),
          endDate: new Date(formEndDate).toISOString(),
          notes: formNotes || undefined,
        });
      } else {
        await budgetsService.create({
          categoryId: formCategoryId,
          amount: Number(formAmount),
          startDate: new Date(formStartDate).toISOString(),
          endDate: new Date(formEndDate).toISOString(),
          notes: formNotes || undefined,
        });
      }
      setIsModalOpen(false);
      await loadAllData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save budget.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsSubmitting(true);
    try {
      await budgetsService.delete(deletingId);
      setDeletingId(null);
      await loadAllData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete budget.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalBudgeted = budgets.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Budgets Planner</h1>
          <p className="text-sm text-slate-400 mt-1">
            Set spending targets by category and prevent overspending.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          disabled={categories.length === 0}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition-all cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          <span>New Budget</span>
        </button>
      </div>

      {categories.length === 0 && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center space-x-3 text-amber-400 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>Please create at least one category before setting up a budget limit.</span>
        </div>
      )}

      {/* Overview stats */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-800/80 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Total Allocated Budget
          </span>
          <div className="text-3xl font-extrabold text-slate-100 tracking-tight mt-1">
            ${totalBudgeted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="flex items-center space-x-4 text-xs text-slate-400">
          <div>
            <span className="text-slate-200 font-semibold">{budgets.length}</span> Active Limits
          </div>
        </div>
      </div>

      {/* Budgets Grid */}
      {isLoading ? (
        <LoadingSpinner size="lg" text="Loading budgets..." />
      ) : budgets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {budgets.map((b) => {
            const spent = transactions
              .filter(
                (t) =>
                  t.categoryId === b.categoryId &&
                  t.type === TransactionType.Expense &&
                  new Date(t.date) >= new Date(b.startDate) &&
                  new Date(t.date) <= new Date(b.endDate)
              )
              .reduce((acc, curr) => acc + curr.amount, 0);

            const percent = Math.min(Math.round((spent / b.amount) * 100), 100);
            const remaining = Math.max(b.amount - spent, 0);
            const isOver = spent > b.amount;

            return (
              <div
                key={b.id}
                className="group relative p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all duration-200 shadow-xl flex flex-col justify-between space-y-5"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-slate-100 group-hover:text-emerald-400 transition-colors">
                      {b.categoryName}
                    </h3>
                    <div className="flex items-center space-x-1 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {new Date(b.startDate).toLocaleDateString()} -{' '}
                        {new Date(b.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEdit(b)}
                      className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      title="Edit Budget"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingId(b.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                      title="Delete Budget"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar & Indicators */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Progress</span>
                    <Badge variant={isOver ? 'rose' : percent > 80 ? 'amber' : 'emerald'} size="sm">
                      {isOver ? `Over by $${(spent - b.amount).toFixed(2)}` : `${percent}%`}
                    </Badge>
                  </div>
                  <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isOver ? 'bg-rose-500' : percent > 80 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500 block text-[10px]">SPENT</span>
                    <span className="font-semibold text-slate-200">${spent.toFixed(2)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 block text-[10px]">BUDGET</span>
                    <span className="font-bold text-slate-100">${Number(b.amount).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={PieChart}
          title="No Budgets Set"
          description="Create spending limits for categories to monitor your monthly expenditures."
          actionText="Create Budget"
          onAction={handleOpenCreate}
        />
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBudget ? 'Edit Budget' : 'Create Budget'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              value={formCategoryId}
              onChange={(e) => setFormCategoryId(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Budget Limit Amount ($)
            </label>
            <input
              type="number"
              step="0.01"
              required
              min="1"
              value={formAmount}
              onChange={(e) => setFormAmount(parseFloat(e.target.value) || 0)}
              className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <input
                type="date"
                required
                value={formStartDate}
                onChange={(e) => setFormStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <input
                type="date"
                required
                value={formEndDate}
                onChange={(e) => setFormEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="e.g. Monthly dining and eating out limit"
              className="w-full px-3.5 py-2 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl shadow-lg shadow-emerald-950 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : editingBudget ? 'Update Budget' : 'Save Budget'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Budget"
        message="Are you sure you want to delete this budget limit?"
        confirmText="Delete"
        isLoading={isSubmitting}
      />
    </div>
  );
};
