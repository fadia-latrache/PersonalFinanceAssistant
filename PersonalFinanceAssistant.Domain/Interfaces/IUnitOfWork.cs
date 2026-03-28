using PersonalFinanceAssistant.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Domain.Interfaces
{
    public interface IUnitOfWork : IDisposable
    {
        IRepository<User> Users { get; }
        IRepository<Account> Accounts { get; }
        IRepository<Transaction> Transactions { get; }
        IRepository<Budget> Budgets { get; }
        IRepository<TransactionCategory> TransactionCategories { get; }
        Task<int> CompleteAsync();
    }
}
