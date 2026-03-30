using Moq;
using PersonalFinanceAssistant.Application.Common.Interfaces;
using PersonalFinanceAssistant.Application.Transactions.Commands.CreateTransaction;
using PersonalFinanceAssistant.Domain.Entities;
using PersonalFinanceAssistant.Domain.Enums;
using PersonalFinanceAssistant.Domain.Interfaces;
using System;
using System.Collections.Generic;
using System.Text;
using System.Timers;

namespace PersonalFinanceAssistant.Application.UnitTests.Transactions.Commands
{

    public class CreateTransactionCommandHandlerTests
    {
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly Mock<ICurrentUserService> _mockCurrentUserService;
        private readonly CreateTransactionCommandHandler _handler;
        public CreateTransactionCommandHandlerTests()
        {
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _mockCurrentUserService = new Mock<ICurrentUserService>();
            _handler = new CreateTransactionCommandHandler(_mockUnitOfWork.Object,
            _mockCurrentUserService.Object);
        }
        [Fact]
        public async Task Handle_GivenValidCommand_ShouldCreateTransactionAndReturnId()
        {
            // Arrange
            var command = new CreateTransactionCommand
            {
                AccountId = 1,
                CategoryId = 1,
                Amount = 100.00m,
                Type = TransactionType.Expense,
                Date = DateTime.UtcNow,
                Description = "Groceries",
                Notes = "Weekly shopping"
            };
            _mockCurrentUserService.Setup(s => s.UserId).Returns("1");
            _mockUnitOfWork.Setup(u => u.Transactions.AddAsync(It.IsAny<Transaction>
            ())).Returns(Task.CompletedTask);
            _mockUnitOfWork.Setup(u => u.CompleteAsync()).ReturnsAsync(1); // Simulate 1 change saved
                                                                           // Act
            var result = await _handler.Handle(command, CancellationToken.None);
            // Assert
            _mockUnitOfWork.Verify(u => u.Transactions.AddAsync(It.Is<Transaction>(t =>
            t.AccountId == command.AccountId &&
            t.CategoryId == command.CategoryId &&
            t.Amount == command.Amount &&
            t.Type == command.Type &&
            t.Description == command.Description &&
            t.CreatedBy == "1"
            )), Times.Once);
            _mockUnitOfWork.Verify(u => u.CompleteAsync(), Times.Once);
            Assert.IsType<int>(result);
            Assert.True(result > 0); // Assuming Id is set after AddAsync and SaveChanges
        }
        [Fact]
        public async Task Handle_GivenUnauthorizedUser_ShouldThrowUnauthorizedAccessException()
        {
            // Arrange
            var command = new CreateTransactionCommand
            {
                AccountId = 1,
                CategoryId = 1,
                Amount = 100.00m,
                Type = TransactionType.Expense,
                Date = DateTime.UtcNow,
                Description = "Groceries",
                Notes = "Weekly shopping"
            };
            _mockCurrentUserService.Setup(s => s.UserId).Returns((string)null!); // Simulate unauthenticated user
                                                                                 // Act & Assert
            await Assert.ThrowsAsync<UnauthorizedAccessException>(() => _handler.Handle(command,
            CancellationToken.None));
        }
    }
}
