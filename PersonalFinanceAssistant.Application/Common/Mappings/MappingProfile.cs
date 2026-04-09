using AutoMapper;
using PersonalFinanceAssistant.Application.Transactions.Queries.GetAccountTransactions;
using PersonalFinanceAssistant.Application.Accounts.Dtos;
using PersonalFinanceAssistant.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Common.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<Transaction, TransactionDto>()
            .ForMember(dest => dest.AccountName, opt => opt.MapFrom(src => src.Account.Name))
            .ForMember(dest => dest.CategoryName, opt => opt.MapFrom(src => src.Category.Name));
            
            CreateMap<Account, AccountDto>();
            CreateMap<Account, AccountDto>();
            CreateMap<Account, AccountDto>();
            CreateMap<Account, AccountDto>();
            

        }
    }

}
