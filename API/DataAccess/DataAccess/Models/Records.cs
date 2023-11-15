using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using DataAccess.Miscellaneous;
using DataAccess.Miscellaneous.Validations;
using Gremlin.Net.Process.Traversal;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using JsonConverter = Newtonsoft.Json.JsonConverter;
using JsonConverterAttribute = Newtonsoft.Json.JsonConverterAttribute;

namespace DataAccess.Models
{
    public class Records
    {
        #region "Nodes"
        public record PersonV
        {
            private int _age;
            private Guid _id;
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
          
            public Guid ID { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string PersonID { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [Required]
            public string Name { get; set; }


            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public Int64? Age { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
           // [ValueInEnum(typeof(Reference.Gender), ErrorMessage = "Invalid gender value")]
            public string? Gender { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string? CulturalStatus { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string? Ethnicity { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter)),
            JsonProperty("PrimaryAddress")]
            public string? PrimaryContactAddress { get; set; }
        }


        public record CarerV
        {
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]

            public Guid ID { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [Required]
            public String carer_name { get; set; }
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string carer_entity_type { get; set; }
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string carer_type { get; set; }
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string carer_entity_status { get; set; }
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string care_entity_serviceoutlet { get; set; }

        }
        public record HouseHoldV
        {

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            
            public Guid ID { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]

            public Guid person_ID { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]

            [Required]
            public string person_name { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
           

            public string person_type { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string address { get; set; }

        }

        public record ServiceOutletV
        {
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            public Guid ID { get; set; }
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string service_outlet { get; set; }
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string service_outlet_alternate_name { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string service_provider { get; set; }
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string service_outlet_service_type { get;set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string business_unit_region { get; set; }
        }
        #endregion

        #region "Edges"
        public record RelationshipE
        {
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            public Guid ID { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid FromId { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid ToId { get; set; }

            [Required]
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            
            public string RelationshipType { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            
            public Int64? EcoMapLevel { get; set; }



        }

        public record CarerHouseHoldE
        {

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]

            public Guid ID { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid from_carer_id { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid to_household_id { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string relationship_to_carer { get; set; }
        }
        public record PlacementE
        {

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]

            public Guid ID { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid from_person_id { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid to_placementtype_id { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [Required]
            public string placement_type { get; set; }
        }

        #endregion

        #region "Message Request"
        public record RelationshipRequest
        {

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]

            public Guid FromId { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid ToId { get; set; }

            [Required]
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string RelationshipType { get; set; }

             
            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public Int64? EcoMapLevel { get; set; }



        }
        public record CarerHouseHoldRequest
        {
 

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid from_carer_id { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid to_household_id { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            public string relationship_to_carer { get; set; }



        }
        public record PlacementRequest
        {
             

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid from_person_id { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            [Required]
            public Guid to_placementtype_id { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            [Required]
            public string placement_type { get; set; }
        }

        #endregion

        #region "Frontend"

        public record NodeProperty
        {
            public string fullName { get; set; }

            public string relationship_id { get; set; }

            public string relationship_name { get; set; }

            public string contactID { get; set; }
            public string PersonID { get; set; }

        }
        public record Node
        {
            [JsonProperty("v")]
            public string PersonID { get; set; }
            [JsonProperty("value")]
            public NodeProperty prop { get; set; }
        }
        public record Edge
        {
            [JsonProperty("v")]
            public string FromID { get; set; }
            [JsonProperty("w")]
            public string ToID { get; set; }

            [JsonProperty("value")]
            public string RelationName { get; set; }
        }
        #endregion

        #region "Misc"
        public record RelationshipTemp
        {
            public String ID { get; set; }


            public String FromId { get; set; }


            public String ToId { get; set; }

            [Required]
            public string RelationshipType { get; set; }


            public Int64? EcoMapLevel { get; set; }



        }
        #endregion

    }
}
