using System;
using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using DataAccess.Miscellaneous;
using DataAccess.Miscellaneous.Validations;
using ExRam.Gremlinq.Core.GraphElements;
using ExRam.Gremlinq.Core;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using JsonConverter = Newtonsoft.Json.JsonConverter;
using JsonConverterAttribute = Newtonsoft.Json.JsonConverterAttribute;

namespace DataAccess.Models
{

    #region "Nodes"

    public class PersonV : Vertex
    {

       [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string PersonID { get; set; }

         
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public bool? Passed { get; set; }


        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        [Required]
        public string Name { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? AgeVerified { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public Int64? Age { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        // [ValueInEnum(typeof(Reference.Gender), ErrorMessage = "Invalid gender value")]
        public string? Gender { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? CulturalStatus { get; set; }

       
        public string[]? Ethnicities { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? PrimaryAddress { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? Religion { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? CaseManager { get; set; }
            

        public DateTime? DOB { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? UnBornChildStatus { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public bool? UnBornChildDetails { get; set; }
        public string[]? MedicalConditions { get; set; }

        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? GenderIdentities { get; set; }

      
    }


        public class CarerV:Vertex
        {
            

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
        public class HouseHoldV:Vertex
        {
 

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

        public class ServiceOutletV:Vertex
        {
           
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
        public class RelatesToE: Edge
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
            
            public string? RelationshipType { get; set; }

            [JsonConverter(typeof(ArrayToSingleStringConverter))]
            
            public string? EcoMapLevel { get; set; }



        }

        public class CarerHouseHoldE: Edge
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
        public class PlacementE:Edge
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

    #region "Message Request"
    //public class RelationshipRequest
    //{

    //    [JsonConverter(typeof(ArrayToSingleStringConverter))]
    //    [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
    //    [Required]

    //    public Guid FromId { get; set; }

    //    [JsonConverter(typeof(ArrayToSingleStringConverter))]
    //    [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
    //    [Required]
    //    public Guid ToId { get; set; }

    //    [Required]
    //    [JsonConverter(typeof(ArrayToSingleStringConverter))]
    //    public string RelationshipType { get; set; }


    //    [JsonConverter(typeof(ArrayToSingleStringConverter))]
    //    public Int64? EcoMapLevel { get; set; }



    //}
    public class CarerHouseHoldRequest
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
        public class PlacementRequest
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

        public class NodeProperty
        {
            public string fullName { get; set; }

            public string relationship_id { get; set; }

            public string relationship_name { get; set; }

            public string contactID { get; set; }
            public string PersonID { get; set; }

        }
        public class Node
        {
            [JsonProperty("v")]
            public string PersonID { get; set; }
            [JsonProperty("value")]
            public NodeProperty prop { get; set; }
        }
        public class RelationshipEdge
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
        public class RelationshipTemp
        {
            public String ID { get; set; }


            public String FromId { get; set; }


            public String ToId { get; set; }

            [Required]
            public string RelationshipType { get; set; }


            public string? EcoMapLevel { get; set; }



        }

    #endregion

}

