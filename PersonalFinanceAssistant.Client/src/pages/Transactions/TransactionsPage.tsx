import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  Plus,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  Edit2,
  Trash2,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import {
  accountsService,
  categoriesService,
  transactionsService,
} from '../../services/api';
import {
  AccountDto,
  TransactionCategoryDto,
  TransactionDto,
  TransactionType,
  TransactionTypeLabels,
} from '../../types';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Badge } from '../../components/common/Badge';

export const TransactionsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [categories, setCategories] = useState<TransactionCategoryDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Filters
  const [selectedAccountId, setSelectedAccountId] = useState<string>('all');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<TransactionDto | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Form State
  const [formAccountId, setFormAccountId] = useState<number>(0);
  const [formCategoryId, setFormCategoryId] = useState<number>(0);
  const [formAmount, setFormAmount] = useState<number>(0);
  const [formType, setFormType] = useState<TransactionType>(TransactionType.Expense);
  const [formDate, setFormDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [formDescription, setFormDescription] = useState('');
  const [formNotes, setFormNotes] = useState('');

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (searchParams.get('add') === 'true' && accounts.length > 0 && categories.length > 0) {
      handleOpenCreate();
      searchParams.delete('add');
      setSearchParams(searchParams);
    }
  }, [accounts, categories]);

  const loadAllData = async () => {
    setIsLoading(true);
    try {
      const [accs, cats] = await Promise.all([
        accountsService.getAll(),
        categoriesService.getAll(),
      ]);
      setAccounts(accs);
      setCategories(cats);

      if (accs.length > 0) {
        const txPromises = accs.map((a) => transactionsService.getByAccount(a.id));
        const txResults = await Promise.all(txPromises);
        setTransactions(txResults.flat());
      }
    } catch (err) {
      console.error(err);
      setError('Failed to load transaction data.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingTransaction(null);
    setFormAccountId(accounts[0]?.id || 0);
    setFormCategoryId(categories[0]?.id || 0);
    setFormAmount(0);
    setFormType(TransactionType.Expense);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormDescription('');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tx: TransactionDto) => {
    setEditingTransaction(tx);
    setFormAccountId(tx.accountId);
    setFormCategoryId(tx.categoryId);
    setFormAmount(tx.amount);
    setFormType(tx.type);
    setFormDate(new Date(tx.date).toISOString().split('T')[0]);
    setFormDescription(tx.description);
    setFormNotes(tx.notes || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAccountId || !formCategoryId) {
      alert('Please select both an account and a category.');
      return;
    }
    setIsSubmitting(true);
    try {
      if (editingTransaction) {
        await transactionsService.update(editingTransaction.id, {
          id: editingTransaction.id,
          accountId: formAccountId,
          categoryId: formCategoryId,
          amount: Number(formAmount),
          type: formType,
          date: new Date(formDate).toISOString(),
          description: formDescription,
          notes: formNotes || undefined,
        });
      } else {
        await transactionsService.create({
          accountId: formAccountId,
          categoryId: formCategoryId,
          amount: Number(formAmount),
          type: formType,
          date: new Date(formDate).toISOString(),
          description: formDescription,
          notes: formNotes || undefined,
        });
      }
      setIsModalOpen(false);
      await loadAllData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save transaction.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsSubmitting(true);
    try {
      await transactionsService.delete(deletingId);
      setDeletingId(null);
      await loadAllData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete transaction.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered transactions
  const filteredTransactions = transactions
    .filter((t) => {
      if (selectedAccountId !== 'all' && t.accountId !== Number(selectedAccountId)) return false;
      if (selectedCategoryId !== 'all' && t.categoryId !== Number(selectedCategoryId)) return false;
      if (selectedType !== 'all' && t.type !== Number(selectedType)) return false;
      if (
        searchQuery &&
        !t.description.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(t.notes && t.notes.toLowerCase().includes(searchQuery.toLowerCase()))
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Transactions</h1>
          <p className="text-sm text-slate-400 mt-1">
            Track income, categorize expenses, and inspect detailed records.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          disabled={accounts.length === 0 || categories.length === 0}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition-all cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          <span>New Transaction</span>
        </button>
      </div>

      {accounts.length === 0 && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center space-x-3 text-amber-400 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>You need to create at least one account before recording transactions.</span>
        </div>
      )}

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Account Filter */}
        <select
          value={selectedAccountId}
          onChange={(e) => setSelectedAccountId(e.target.value)}
          className="w-full px-3 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="all">All Accounts</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        {/* Category Filter */}
        <select
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(e.target.value)}
          className="w-full px-3 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Type Filter */}
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="w-full px-3 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-emerald-500 cursor-pointer"
        >
          <option value="all">All Types</option>
          <option value={TransactionType.Income}>Income</option>
          <option value={TransactionType.Expense}>Expense</option>
        </select>
      </div>

      {/* Transactions Table / List */}
      {isLoading ? (
        <LoadingSpinner size="lg" text="Loading transactions..." />
      ) : filteredTransactions.length > 0 ? (
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4">Transaction</th>
                  <th className="px-6 py-4">Account</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredTransactions.map((tx) => {
                  const isIncome = tx.type === TransactionType.Income;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-800/40 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`p-2 rounded-xl shrink-0 ${
                              isIncome
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}
                          >
                            {isIncome ? (
                              <TrendingUp className="w-4 h-4" />
                            ) : (
                              <TrendingDown className="w-4 h-4" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-100">{tx.description}</div>
                            {tx.notes && <div className="text-[11px] text-slate-500">{tx.notes}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-300">{tx.accountName}</td>
                      <td className="px-6 py-4">
                        <Badge variant="purple" size="sm">
                          {tx.categoryName || 'General'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        {new Date(tx.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-sm">
                        <span className={isIncome ? 'text-emerald-400' : 'text-rose-400'}>
                          {isIncome ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => handleOpenEdit(tx)}
                            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeletingId(tx.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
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
          icon={ArrowLeftRight}
          title="No Transactions Found"
          description="Try adjusting your filters or record a new transaction to begin."
          actionText="Add Transaction"
          onAction={handleOpenCreate}
        />
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTransaction ? 'Edit Transaction' : 'Record Transaction'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <input
              type="text"
              required
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="e.g. Grocery Shopping, Client Payment"
              className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Type
              </label>
              <select
                value={formType}
                onChange={(e) => setFormType(Number(e.target.value) as TransactionType)}
                className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value={TransactionType.Expense}>Expense</option>
                <option value={TransactionType.Income}>Income</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Amount ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                min="0.01"
                value={formAmount}
                onChange={(e) => setFormAmount(parseFloat(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Account
              </label>
              <select
                value={formAccountId}
                onChange={(e) => setFormAccountId(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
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
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Date
            </label>
            <input
              type="date"
              required
              value={formDate}
              onChange={(e) => setFormDate(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Additional details, tax invoice notes..."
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
              {isSubmitting ? 'Saving...' : editingTransaction ? 'Update' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Transaction"
        message="Are you sure you want to delete this transaction record? This will adjust the account balance."
        confirmText="Delete"
        isLoading={isSubmitting}
      />
    </div>
  );
};
