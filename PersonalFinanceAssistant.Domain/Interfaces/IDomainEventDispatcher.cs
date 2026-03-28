using PersonalFinanceAssistant.Domain.Common;
using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Domain.Interfaces
{
    public interface IDomainEventDispatcher
    {
        Task DispatchAndClearEvents(IEnumerable<BaseEntity> entitiesWithEvents);
    }

}
