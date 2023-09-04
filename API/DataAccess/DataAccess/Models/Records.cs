using System.ComponentModel.DataAnnotations;
using Newtonsoft.Json;
namespace DataAccess.Models
{
    public class Records
    {
        public record PersonV
        {
            public string ID { get; set; }
            public string PersonID { get; set; }
            [Required]
            public string Name { get; set; }
            public DateTime? DOB { get; set; }
            public int Age { get; set; }
            public string? Gender { get; set; }
            public string? CulturalStatus { get; set; }
            public string? Ethnicity { get; set; }
            public string? PrimaryContactAddress { get; set; }
        }

        public record RelationshipE
        {
            public string FromId { get; set; }
            public string ToId { get; set; }

            [Required]
            public string RelationshipType { get; set; }

            public int EcoMapLevel { get; set; }



        }
    }
}
