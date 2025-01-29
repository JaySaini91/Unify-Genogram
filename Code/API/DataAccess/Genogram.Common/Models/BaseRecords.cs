
using Newtonsoft.Json;
using Genogram.Common.Miscellaneous;
using Genogram.Common.Miscellaneous.Validations;
using System.ComponentModel.DataAnnotations;
using Genogram.Common.Helpers;


namespace Genogram.Common.Models
{
    public interface IEntity
    {
        public Guid ID { get; set; }
    }
    public class Vertex : IEntity
    {
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
        public Guid ID { get; set; }

        [GremlinProperty("pk")]
        public string pk { get; set; } = "default";
    }
    public class Edge : IEntity
    {
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
        public Guid ID { get; set; }
        public string? label { get; set; }
        [GremlinProperty("FromId")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]

        [Required]
        public Guid FromId { get; set; }

        [GremlinProperty("ToId")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
        [Required]

        public Guid ToId { get; set; }




    }
}
