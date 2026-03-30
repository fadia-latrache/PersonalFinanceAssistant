using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Application.Analytics.Commands.GenerateAllUsersMonthlySummaries
{
    public record class GenerateAllUsersMonthlySummariesCommand : IRequest<Unit>;
   

}
