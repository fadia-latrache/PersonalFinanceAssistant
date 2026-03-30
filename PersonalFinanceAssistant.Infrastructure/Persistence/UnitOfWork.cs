using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Interfaces;
using PersonalFinanceAssistant.Infrastructure.Persistence.Repositories;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Infrastructure.Persistence
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ApplicationDbContext _context;
        private IRepository<User>? _users;
        private IRepository<Account>? _accounts;
        private IRepository<Transaction>? _transactions;
        private IRepository<Budget>? _budgets;
        private IRepository<TransactionCategory>? _transactionCategories;
        public UnitOfWork(ApplicationDbContext context)
        {
            _context = context;
        }
        public IRepository<User> Users => _users ??= new GenericRepository<User>(_context);
        public IRepository<Account> Accounts => _accounts ??= new GenericRepository<Account>(_context);
        public IRepository<Transaction> Transactions => _transactions ??= new GenericRepository<Transaction>
        (_context);
        public IRepository<Budget> Budgets => _budgets ??= new GenericRepository<Budget>(_context);
        public IRepository<TransactionCategory> TransactionCategories => _transactionCategories ??= new
        GenericRepository<TransactionCategory>(_context);
        public async Task<int> CompleteAsync()
        {
            return await _context.SaveChangesAsync();
        }
        public void Dispose()
        {
            _context.Dispose();
        }
    }

}
