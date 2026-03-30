using System;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using PersonalFinanceAssistant.Application.Common.Interfaces;

namespace PersonalFinanceAssistant.Infrastructure.Persistence
{
    // Design-time factory for EF Core tools (migrations)
    public class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
    {
        public ApplicationDbContext CreateDbContext(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();

            // Try environment variable first, then fallback to a sensible default used in appsettings
            var connectionString = Environment.GetEnvironmentVariable("DEFAULT_CONNECTION")
                ?? "Host=localhost;Port=5432;Database=PersonalFinanceAssistantDb;Username=postgres;Password=admin";

            optionsBuilder.UseNpgsql(connectionString);

            // Provide a simple design-time implementation of ICurrentUserService
            var currentUserService = new DesignTimeCurrentUserService();

            return new ApplicationDbContext(optionsBuilder.Options, currentUserService);
        }

        private class DesignTimeCurrentUserService : ICurrentUserService
        {
            public string? UserId => "System";
            public string? UserRole => null;
        }
    }
}
