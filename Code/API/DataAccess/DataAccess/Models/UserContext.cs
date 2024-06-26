using Microsoft.Azure.Documents;

namespace DataAccess.Models
{
    public class UserContext
    {

        public string UserId { get; set; }
        public PermissionMode PermissionMode { get; set; }
        public string PartitionKey { get; set; }

        
    }
}
