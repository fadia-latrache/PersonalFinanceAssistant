using FluentValidation;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Transactions.Commands.CreateTransaction
{
    public class CreateTransactionCommandValidator : AbstractValidator<CreateTransactionCommand>
    {
        public CreateTransactionCommandValidator()
        {
            RuleFor(v => v.AccountId)
            .GreaterThan(0).WithMessage("Account ID must be greater than 0.");
            RuleFor(v => v.CategoryId)
            .GreaterThan(0).WithMessage("Category ID must be greater than 0.");
            RuleFor(v => v.Amount)
            .GreaterThan(0).WithMessage("Amount must be greater than 0.");
            RuleFor(v => v.Description)
            .NotEmpty().WithMessage("Description is required.")
            .MaximumLength(200).WithMessage("Description must not exceed 200 characters.");
            RuleFor(v => v.Date)
            .NotEmpty().WithMessage("Date is required.")
            .LessThanOrEqualTo(DateTime.UtcNow).WithMessage("Date cannot be in the future.");
        }
    }
}
