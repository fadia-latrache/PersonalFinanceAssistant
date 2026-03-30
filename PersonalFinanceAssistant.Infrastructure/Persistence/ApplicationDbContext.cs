using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using PersonalFinanceAssistant.Domain.Common;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Application.Common.Interfaces;

using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Infrastructure.Persistence
{

    public class ApplicationDbContext : DbContext
    {
        private readonly ICurrentUserService _currentUserService;
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options, ICurrentUserService
        currentUserService)
        : base(options)
        {
            _currentUserService = currentUserService;
        }
        public DbSet<User> Users => Set<User>();
        public DbSet<Account> Accounts => Set<Account>();
        public DbSet<Transaction> Transactions => Set<Transaction>();
        public DbSet<Budget> Budgets => Set<Budget>();
        public DbSet<TransactionCategory> TransactionCategories => Set<TransactionCategory>();
        public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = new
        CancellationToken())
        {
            foreach (var entry in ChangeTracker.Entries<BaseAuditableEntity>()!)
            {
                switch (entry.State)
                {
                    case EntityState.Added:
                        entry.Entity.CreatedBy = _currentUserService.UserId ?? "System"; // Or a default user
                        entry.Entity.Created = DateTime.UtcNow;
                        break;
                    case EntityState.Modified:
                        entry.Entity.LastModifiedBy = _currentUserService.UserId ?? "System";
                        entry.Entity.LastModified = DateTime.UtcNow;
                        break;
                }
            }
            return await base.SaveChangesAsync(cancellationToken);
        }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            // Configure relationships
            modelBuilder.Entity<User>()
            .HasMany(u => u.Accounts)
            .WithOne(a => a.User)
            .HasForeignKey(a => a.UserId)
            .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<User>()
            .HasMany(u => u.Budgets)
            .WithOne(b => b.User)
            .HasForeignKey(b => b.UserId)
            .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<User>()
            .HasMany(u => u.TransactionCategories)
            .WithOne(tc => tc.User)
            .HasForeignKey(tc => tc.UserId)
            .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<Account>()
            .HasMany(a => a.Transactions)
            .WithOne(t => t.Account)
            .HasForeignKey(t => t.AccountId)
            .OnDelete(DeleteBehavior.Cascade);
                    modelBuilder.Entity<Transaction>()
            .HasOne(t => t.Category)
            .WithMany(tc => tc.Transactions)
            .HasForeignKey(t => t.CategoryId)
            .OnDelete(DeleteBehavior.Restrict); // Prevent deleting category if transactions exist
                    modelBuilder.Entity<Budget>()
            .HasOne(b => b.Category)
            .WithMany(tc => tc.Budgets)
            .HasForeignKey(b => b.CategoryId)
            .OnDelete(DeleteBehavior.Restrict); // Prevent deleting category if budgets exist
                                                // Seed initial data (optional)
            // Use a fixed seed date to avoid non-deterministic model changes caused by DateTime.UtcNow
            var seedDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);

            modelBuilder.Entity<TransactionCategory>().HasData(new TransactionCategory {
        Id = 1, UserId = 1, Name = "Groceries", Created = seedDate,
        CreatedBy = "System" },
    new TransactionCategory {
        Id = 2, UserId = 1, Name = "Salary", Created = seedDate,
        CreatedBy = "System" },
    new TransactionCategory {
        Id = 3, UserId = 1, Name = "Utilities", Created = seedDate,
        CreatedBy = "System" },
    new TransactionCategory {
        Id = 4, UserId = 1, Name = "Rent", Created = seedDate, CreatedBy
    = "System" },
    new TransactionCategory {
        Id = 5, UserId = 1, Name = "Transportation", Created = seedDate,
        CreatedBy = "System" },
    new TransactionCategory {
        Id = 6, UserId = 1, Name = "Entertainment", Created = seedDate,
        CreatedBy = "System" },
    new TransactionCategory {
        Id = 7, UserId = 1, Name = "Health", Created = seedDate,
        CreatedBy = "System" },
    new TransactionCategory { Id = 8, UserId = 1, Name = "Education", Created = seedDate, CreatedBy = "System" }
    );
        }
    } 
}


