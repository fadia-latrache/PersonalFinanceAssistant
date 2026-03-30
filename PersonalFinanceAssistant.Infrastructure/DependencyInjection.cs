using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Domain.Interfaces;
using PersonalFinanceAssistant.Infrastructure.Persistence;
using PersonalFinanceAssistant.Infrastructure.Persistence.Repositories;
using PersonalFinanceAssistant.Infrastructure.Services;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration
        configuration)
        {
            services.AddDbContext<ApplicationDbContext>(options =>
            options.UseNpgsql(configuration.GetConnectionString("DefaultConnection")));
            services.AddScoped<IUnitOfWork, UnitOfWork>();
            services.AddScoped(typeof(IRepository<>), typeof(GenericRepository<>));
            services.AddTransient<IFileExportService, FileExportService>();
            services.AddScoped<IAuthService, AuthService>();
            services.AddHttpClient<IOpenAIService, OpenAIService>(client =>
            {
                client.BaseAddress = new Uri("https://api.openai.com/v1/");
            });

            return services;
        }
    }

}
