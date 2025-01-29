using Microsoft.Azure.Documents;

namespace Genogram.Common.Models
{
    public class UserContext
    {

        public string UserId { get; set; }
        public PermissionMode PermissionMode { get; set; }
        public string PartitionKey { get; set; }

        
    }
}
