import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Wallet,
  Plus,
  CreditCard,
  Building,
  PiggyBank,
  TrendingUp,
  Banknote,
  Edit2,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { accountsService } from '../../services/api';
import { AccountDto, AccountType, AccountTypeLabels, CreateAccountRequest } from '../../types';
import { Modal } from '../../components/common/Modal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Badge } from '../../components/common/Badge';

const accountTypeIcons: Record<AccountType, React.ElementType> = {
  [AccountType.Checking]: Building,
  [AccountType.Savings]: PiggyBank,
  [AccountType.CreditCard]: CreditCard,
  [AccountType.Investment]: TrendingUp,
  [AccountType.Cash]: Banknote,
};

const accountTypeBadgeVariant: Record<AccountType, 'emerald' | 'blue' | 'purple' | 'amber' | 'slate'> = {
  [AccountType.Checking]: 'blue',
  [AccountType.Savings]: 'emerald',
  [AccountType.CreditCard]: 'amber',
  [AccountType.Investment]: 'purple',
  [AccountType.Cash]: 'slate',
};

export const AccountsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AccountDto | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>(AccountType.Checking);
  const [balance, setBalance] = useState<number>(0);
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    loadAccounts();
    if (searchParams.get('add') === 'true') {
      handleOpenCreate();
      searchParams.delete('add');
      setSearchParams(searchParams);
    }
  }, []);

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      const data = await accountsService.getAll();
      setAccounts(data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load accounts.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingAccount(null);
    setName('');
    setType(AccountType.Checking);
    setBalance(0);
    setCurrency('USD');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (account: AccountDto) => {
    setEditingAccount(account);
    setName(account.name);
    setType(account.type);
    setBalance(account.balance);
    setCurrency(account.currency);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingAccount) {
        await accountsService.update(editingAccount.id, {
          id: editingAccount.id,
          name,
          type,
          balance: Number(balance),
          currency,
        });
      } else {
        await accountsService.create({
          name,
          type,
          balance: Number(balance),
          currency,
        });
      }
      setIsModalOpen(false);
      await loadAccounts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingId) return;
    setIsSubmitting(true);
    try {
      await accountsService.delete(deletingId);
      setDeletingId(null);
      await loadAccounts();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete account.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalBalance = accounts.reduce((acc, curr) => acc + curr.balance, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Accounts & Balances</h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage your bank accounts, credit cards, investments, and cash wallets.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-950 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Account</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center space-x-3 text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Overview stats */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-800/80 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Liquid Worth</span>
          <div className="text-3xl font-extrabold text-slate-100 tracking-tight mt-1">
            ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
        </div>
        <div className="flex items-center space-x-4 text-xs text-slate-400">
          <div>
            <span className="text-slate-200 font-semibold">{accounts.length}</span> Total Accounts
          </div>
        </div>
      </div>

      {/* Account Cards Grid */}
      {isLoading ? (
        <LoadingSpinner size="lg" text="Loading accounts..." />
      ) : accounts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {accounts.map((acc) => {
            const Icon = accountTypeIcons[acc.type] || Wallet;
            const badgeVariant = accountTypeBadgeVariant[acc.type] || 'slate';

            return (
              <div
                key={acc.id}
                className="group relative p-6 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 transition-all duration-200 shadow-xl flex flex-col justify-between space-y-6"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-3 rounded-xl bg-slate-800/80 text-emerald-400 border border-slate-700/60 shadow-inner">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-semibold text-slate-100 group-hover:text-emerald-400 transition-colors">
                        {acc.name}
                      </h3>
                      <div className="mt-1">
                        <Badge variant={badgeVariant} size="sm">
                          {AccountTypeLabels[acc.type]}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleOpenEdit(acc)}
                      className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      title="Edit Account"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeletingId(acc.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                      title="Delete Account"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">Current Balance</span>
                  <span className="text-xl font-bold text-slate-100">
                    ${Number(acc.balance).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                    <span className="text-xs text-slate-400 font-normal">{acc.currency}</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Wallet}
          title="No Accounts Found"
          description="You haven't added any financial accounts yet. Add your first checking, savings, or card account to start tracking."
          actionText="Add Account"
          onAction={handleOpenCreate}
        />
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAccount ? 'Edit Account' : 'Create New Account'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Account Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chase Main Checking"
              className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Account Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(Number(e.target.value) as AccountType)}
              className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all cursor-pointer"
            >
              <option value={AccountType.Checking}>Checking</option>
              <option value={AccountType.Savings}>Savings</option>
              <option value={AccountType.CreditCard}>Credit Card</option>
              <option value={AccountType.Investment}>Investment</option>
              <option value={AccountType.Cash}>Cash</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Balance
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={balance}
                onChange={(e) => setBalance(parseFloat(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Currency
              </label>
              <input
                type="text"
                required
                value={currency}
                onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                placeholder="USD"
                maxLength={4}
                className="w-full px-3.5 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-100 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
              />
            </div>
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
              {isSubmitting ? 'Saving...' : editingAccount ? 'Update Account' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Account"
        message="Are you sure you want to delete this account? All associated transactions will be removed."
        confirmText="Delete"
        isLoading={isSubmitting}
      />
    </div>
  );
};
