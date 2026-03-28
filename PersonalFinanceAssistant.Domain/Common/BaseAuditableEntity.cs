using System;
using System.Collections.Generic;
using System.Text;

namespace PersonalFinanceAssistant.Domain.Common
{
    public class BaseAuditableEntity : BaseEntity
    {
        public DateTime Created { get; set; }
        public string? CreatedBy { get; set; }
        public DateTime? LastModified { get; set; }
        public string? LastModifiedBy { get; set; }
    }
}
