using Microsoft.AspNetCore.Mvc;
using DataAccess.Models;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using static DataAccess.Models.Records;
using DataAccess.Data;
using DataAccess.Miscellaneous;
using System.Net.Mime;
using Gremlin.Net.Driver;
using Newtonsoft.Json;
using System.Text.RegularExpressions;
using Newtonsoft.Json.Linq;
using System.Runtime.InteropServices;
using System.Text;
using Gremlin.Net.Process.Traversal;
using Swashbuckle.AspNetCore.Annotations;
using System.ComponentModel.DataAnnotations;
using Gremlin.Net.Structure;
using DataAccess.Miscellaneous.Validations;

namespace DataAccess.Controllers.Vertex
{
    [ApiController]
    [Route("api/Genogram/Person")]
    [Produces(MediaTypeNames.Application.Json)]

    public class PersonController : ControllerBase
    {
        private readonly IGenogramDataStore _genogramData;
        public PersonController(IGenogramDataStore genogramData)
        {
            _genogramData = genogramData;
        }
        /// <summary>
        /// returns a list of person vertices and relationships with other person
        /// </summary>
        /// <returns></returns>
        [HttpGet("Hierarchy/{personid}")]
        [SwaggerOperation("GetPersonRelationship")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, description: "Success")]
        public async Task<ActionResult<dynamic>> GetPersonRelationship([FromRoute][Required] string personid)
        {
            // ResultSet<dynamic> persons = await _genogramData.GetHierarchy("9308043U");
            ResultSet<dynamic> persons = await _genogramData.GetHierarchy(personid);
            Dictionary<string, object> Output = new Dictionary<string, object>();
            List<string> RelationshipLabels = new List<string>();
            List<object> RelationshipObjects = new List<object>();

            Dictionary<string, PersonV> Persons = new Dictionary<string, PersonV>();
            Dictionary<string, RelationshipE> relationshipstemp = new Dictionary<string, RelationshipE>();
            Dictionary<string, RelationshipTemp> relationships = new Dictionary<string, RelationshipTemp>();
            List<Node> nodes = new List<Node>();
            List<Records.Edge> edges = new List<Records.Edge>();

            var RelationshipCollections = persons.TakeLast(1);
            foreach (Dictionary<string, object> relation in RelationshipCollections.ToArray().First())
            {

                var labels = relation.Keys.ToList();
                var values = relation.Values.ToList();

                List<List<dynamic>> labelCollection;
                List<dynamic> valueCollection;
                for (int i = 0; i < labels.Count; i++)
                {
                    if (labels[i].Equals("labels"))
                    {
                        var jsonObjects = ((IEnumerable<object>)values[i]).Cast<object>().ToList();

                        foreach (var jsonObject in jsonObjects)
                        {
                            var labelValues = ((IEnumerable<object>)jsonObject).Cast<object>().ToList();
                            foreach (var labelValue in labelValues)
                            {
                                RelationshipLabels.Add(labelValue.ToString());
                            }
                        }



                    }
                    else if (labels[i].Equals("objects"))
                    {
                        var jsonObjects = ((IEnumerable<object>)values[i]).Cast<object>().ToList();


                        foreach (var jsonObject in jsonObjects)
                        {
                            var Jsontext = JsonConvert.SerializeObject(jsonObject);
                            var dataobj = JObject.Parse(Jsontext);

                            if (dataobj.GetValue("label").ToString().Equals("person"))
                            {
                                PersonV personObj = new PersonV();
                                personObj = JsonConvert.DeserializeObject<PersonV>(dataobj.GetValue("properties").ToString(), new ArrayToSingleStringConverter());
                                personObj.ID = (Guid)dataobj.GetValue("id");
                                if (!Persons.ContainsKey(personObj.ID.ToString()))
                                {
                                    Persons.Add(personObj.ID.ToString(), personObj);
                                }

                            }
                            else if (dataobj.GetValue("label").ToString().Equals("RelatesTo"))
                            {
                                RelationshipE relationshipObj = new RelationshipE();
                                relationshipObj = JsonConvert.DeserializeObject<RelationshipE>(dataobj.GetValue("properties").ToString());
                                relationshipObj.ID = (Guid)dataobj.GetValue("id");
                                relationshipObj.FromId = (Guid)dataobj.GetValue("inV");
                                relationshipObj.ToId = (Guid)dataobj.GetValue("outV");
                                if (!relationshipstemp.ContainsKey(relationshipObj.ID.ToString()))
                                {
                                    relationshipstemp.Add(relationshipObj.ID.ToString(), relationshipObj);
                                }

                            }
                            //var labelValues = ((Dictionary<string,object>)jsonObject).Values.ToList();
                            //foreach (var labelValue in labelValues)
                            //{
                            //    RelationshipObjects.Add(labelValue.ToString());
                            //}
                        }

                    }


                }

            }



            foreach (var rel in relationshipstemp.Values)
            {
                var personFrom = Persons.GetValueOrDefault(rel.FromId.ToString());
                var personTo = Persons.GetValueOrDefault(rel.ToId.ToString());
                var rtemp = new RelationshipTemp();
                rtemp.FromId = personFrom.PersonID;
                rtemp.ToId = personTo.PersonID;
                rtemp.RelationshipType  = rel.RelationshipType;
                rtemp.EcoMapLevel  = rel.EcoMapLevel;
                relationships.Add(rel.ID.ToString(), rtemp);

            }
            foreach (var per in Persons.Values)
            {
                Node personNode = new Node();
                NodeProperty personNodeProperty = new NodeProperty();

                personNodeProperty.PersonID = per.PersonID;
                personNodeProperty.fullName = per.Name;
                personNodeProperty.contactID = per.ID.ToString();
                personNodeProperty.relationship_id = null;
                personNodeProperty.relationship_name = null;

                personNode.PersonID = per.PersonID;
                personNode.prop = personNodeProperty;
                nodes.Add(personNode);
            }
            foreach (var _edge in relationships.Values)
            {
                Records.Edge edgeRel = new Records.Edge();
                edgeRel.FromID = _edge.FromId.ToString();
                edgeRel.ToID = _edge.ToId.ToString();
                edgeRel.RelationName = _edge.RelationshipType;
                edges.Add(edgeRel);

            }

            Output.Add("nodes", nodes);
            Output.Add("edges", edges);


            return Ok(Output);

        }
        /// <summary>
        /// Get Person details based on PersonID 
        /// </summary>
        /// <param name="PersonID"></param>
        /// <returns></returns>
        [HttpGet("{PersonID}")]
        [SwaggerOperation("GetPersonByID")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(List<PersonV>), description: "Success")]
        public async Task<IActionResult> GetPerson(string PersonID)
        {
            if (PersonID == null) { return BadRequest("Person Id is not valid"); }

            var response = await _genogramData.GetPersonById(PersonID);
            var _personCollection = new List<PersonV>();


            foreach (var result in response)
            {
                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                PersonV person = GetPersonObj(result, _properties);
                _personCollection.Add(person);

            }
            return Ok(_personCollection);


        }
        /// <summary>
        /// Get person details based on guid
        /// </summary>
        /// <param name="GUID"></param>
        /// <returns></returns>
        [HttpGet]
        [SwaggerOperation("GetPersonByGuid")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(List<PersonV>), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> GetPersonByGuid([FromQuery][Required][RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid GUID)
        {
            if (GUID == null) { return BadRequest("Id is not valid"); }

            var response = await _genogramData.GetPersonByGUID(GUID);
            var _personCollection = new List<PersonV>();


            foreach (var result in response)
            {
                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                PersonV person = GetPersonObj(result, _properties);
                _personCollection.Add(person);

            }
            return Ok(_personCollection);


        }

        /// <summary>
        /// Upsert person details, if doesn't exists, it just creates the person vertex
        /// </summary>
        /// <param name="personV"></param>
        /// <returns></returns>

        [HttpPost]

        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> UpsertPerson([FromBody] PersonV personV)
        {
            try
            {

                if (personV == null) { return BadRequest(); }

                var response = _genogramData.GetPersonByGUID(personV.ID);
                var _personCollection = new List<PersonV>();
                var results = await response;

                foreach (var result in results)
                {
                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                    PersonV person = GetPersonObj(result, _properties);
                    _personCollection.Add(person);

                }




                if (_personCollection.Count() != 0)
                {
                    var updateResponse = await _genogramData.UpdatePerson(personV);
                    _personCollection.Clear();
                    foreach (var result in updateResponse)
                    {
                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                        PersonV person = GetPersonObj(result, _properties);
                        _personCollection.Add(person);

                    }
                    if (_personCollection.Count() == 1)
                    {
                        return Ok(_personCollection);
                    }
                    else
                    {
                        return StatusCode(StatusCodes.Status400BadRequest, "Person couldn't be updated");
                    }

                    

                    
                }
                else
                {
                   var createResponse= await _genogramData.CreatePerson(personV);
                    _personCollection.Clear();
                    foreach (var result in createResponse)
                    {
                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                        PersonV person = GetPersonObj(result, _properties);
                        _personCollection.Add(person);

                    }
                    if (_personCollection.Count() == 1)
                    {
                        return Ok(_personCollection);
                    }
                    else
                    {
                        return StatusCode(StatusCodes.Status400BadRequest, "Person couldn't be crated.");
                    }
                    
                }

            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }





        }
        /// <summary>
        /// Delete Person Vertex by providing GUID of the person
        /// </summary>
        /// <param name="GUID"></param>
        /// <returns></returns>
        [HttpDelete("{GUID}")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> DeletePerson([FromRoute]
                                                           [Required]
                                                           [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid GUID)
        {
            try
            {



                var response = _genogramData.GetPersonByGUID(GUID);
                var _personCollection = new List<PersonV>();
                var results = await response;

                foreach (var result in results)
                {
                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                    PersonV person = GetPersonObj(result, _properties);
                    _personCollection.Add(person);

                }




                if (_personCollection.Count() == 1)
                {
                    var response1 = await _genogramData.DeletePerson(_personCollection.First().ID);
                    var _response = _genogramData.GetPersonByGUID(_personCollection.First().ID);
                    var _results = await _response;

                    foreach (var _result in _results)
                    {
                        return StatusCode(StatusCodes.Status400BadRequest, "Person couldn't be deleted as there was internal problem");

                    }
                    return StatusCode(StatusCodes.Status200OK, "Person deleted");
                }
                else
                {

                    return StatusCode(StatusCodes.Status400BadRequest, "Person doesn't exists");
                }

            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }

        }
        #region "Helper Methods"
        private static object? GetPropertyValue(Dictionary<string, object> _properties, string PropertyName)
        {
            object _dic = _properties.FirstOrDefault(x => x.Key.Equals(value: PropertyName)).Value;
            if (_dic != null)
            {
                return ((Dictionary<string, object>)(_dic as IEnumerable<object>).Last()).GetValueOrDefault("value");
            }
            else { return null; }

        }
        public static PersonV GetPersonObj(Dictionary<string, object> result, Dictionary<string, object> _properties)
        {
            PersonV _person = new PersonV();
            Int64 _age = 0;
            Guid _id;




             Guid.TryParse(result.Where(x => x.Key.Equals("id" )).Select(selector: x => x.Value).ToList().First().ToString(),out _id);
            _person.ID=_id;

            _person.Name = (string)GetPropertyValue(_properties, "Name");
             Int64.TryParse(GetPropertyValue(_properties, "Age").ToString(),out _age );
            _person.Age = _age;

           _person.CulturalStatus = (string?)GetPropertyValue(_properties, "CulturalStatus");

            _person.Gender = (string?)GetPropertyValue(_properties, "Gender");

            _person.PrimaryContactAddress = (string?)GetPropertyValue(_properties, "PrimaryContactAddress");

            _person.Ethnicity = (string?)GetPropertyValue(_properties, "Ethnicity");

            _person.PersonID = (string)GetPropertyValue(_properties, "PersonID");

            return _person;
        }
        #endregion

    }
}