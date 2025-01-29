using System;
using System.ComponentModel.DataAnnotations;
using Genogram.Common.Helpers;
using Genogram.Common.Miscellaneous;
using Genogram.Common.Miscellaneous.Validations;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using JsonConverter = Newtonsoft.Json.JsonConverter;
using JsonConverterAttribute = Newtonsoft.Json.JsonConverterAttribute;


namespace Genogram.Common.Models
{

    #region "Nodes"

    public class PersonV : Vertex
    {

       [GremlinProperty("PersonID")]
       [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string PersonID { get; set; }

        [GremlinProperty("Passed")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public bool? Passed { get; set; }

        [GremlinProperty("Name")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        [Required]
        public string Name { get; set; }

        [GremlinProperty("AgeVerified")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? AgeVerified { get; set; }

        [GremlinProperty("Age")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public Int64? Age { get; set; }

        [GremlinProperty("Gender")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        // [ValueInEnum(typeof(Reference.Gender), ErrorMessage = "Invalid gender value")]
        public string? Gender { get; set; }

        [GremlinProperty("CulturalStatus")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? CulturalStatus { get; set; }

        [GremlinProperty("Ethnicities")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        private string? EthnicitiesJson
        {
            get;
            set;
        }

        
        public string[]? Ethnicities 
        { 
            get => EthnicitiesJson != null ? JsonConvert.DeserializeObject<string[]>(EthnicitiesJson) : null;
                
            set => EthnicitiesJson = value != null ? JsonConvert.SerializeObject(value) : null;
        }
        [GremlinProperty("PrimaryAddress")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? PrimaryAddress { get; set; }

        [GremlinProperty("Religion")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? Religion { get; set; }

        [GremlinProperty("CaseManager")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? CaseManager { get; set; }

        [GremlinProperty("DOB")]
        public DateTime? DOB { get; set; }

        [GremlinProperty("UnBornChildStatus")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public string? UnBornChildStatus { get; set; }

        [GremlinProperty("UnbornChildDetails")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        public bool? UnBornChildDetails { get; set; }

        [GremlinProperty("MedicalConditions")]
        [JsonConverter(typeof(ArrayToSingleStringConverter))]
        private string? MedicalConditionsJson
        {
            get;
            set;
        }
        
        public string[]? MedicalConditions
        
            
        {
            get => MedicalConditionsJson != null ? JsonConvert.DeserializeObject<string[]>(MedicalConditionsJson) : null;

            set => MedicalConditionsJson = value != null ? JsonConvert.SerializeObject(value) : null;
        
        }

        [GremlinProperty("GenderIdentities")]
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

            //[GremlinProperty("FromId")]
            //[JsonConverter(typeof(ArrayToSingleStringConverter))]
            //[RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            
            //[Required]
            //public Guid FromId { get; set; }

            //[GremlinProperty("ToId")]
            //[JsonConverter(typeof(ArrayToSingleStringConverter))]
            //[RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")]
            //[Required]
            
            //public Guid ToId { get; set; }

            [GremlinProperty("RelationshipType")]
            [Required]
            [JsonConverter(typeof(ArrayToSingleStringConverter))] 
            
            public string? RelationshipType { get; set; }

            [GremlinProperty("EcoMapLevel")]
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

