using DataAccess.Miscellaneous.Validations;
using DataAccess.Miscellaneous;
using Newtonsoft.Json;

namespace DataAccess.Models
{
    public class Vertex
    {
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
        public Guid ID { get; set; }
     
       
        public string pk { get; set; } = "default";
    }
    public class Edge
    {
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
        public Guid ID { get; set; }
        public string? label { get; set; }
       

       
            
    }
}
