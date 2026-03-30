using AutoMapper;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using PersonalFinanceAssistant.Application.Common.Behaviours;
using FluentValidation;
using System;
using System.Collections.Generic;
using System.Reflection;
using System.Text;

namespace PersonalFinanceAssistant.Application
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddApplication(this IServiceCollection services)
        {
            services.AddAutoMapper(cfg => { }, Assembly.GetExecutingAssembly());
            services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
            services.AddMediatR(cfg => {
                cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly());
                cfg.AddBehavior(typeof(IPipelineBehavior<,>), typeof(ValidationBehaviour<,>));

            });
            return services;
        }
    }
}
