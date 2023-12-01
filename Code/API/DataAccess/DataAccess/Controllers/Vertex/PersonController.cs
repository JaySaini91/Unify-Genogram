using Microsoft.AspNetCore.Mvc;
using DataAccess.Models;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DataAccess.Models;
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

using DataAccess.Miscellaneous.Validations;
using DataAccess.Miscellaneous.Interfaces;
using ExRam.Gremlinq.Core;
using ExRam.Gremlinq.Core.GraphElements;

namespace DataAccess.Controllers.Vertex
{
    [ApiController]
    [Route("api/Genogram/Person")]
    [Produces(MediaTypeNames.Application.Json)]

    public class PersonController : ControllerBase
    {
        private readonly IGenogramDataStore _genogramData;
        private readonly IMapper _mapper;
        public PersonController(IGenogramDataStore genogramData, IMapper mapper)
        {
            _genogramData = genogramData;
            _mapper = mapper;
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
            object[] persons = await _genogramData.GetHierarchy(personid);
            Dictionary<string, object> Output = new Dictionary<string, object>();
            List<string> RelationshipLabels = new List<string>();
            List<object> RelationshipObjects = new List<object>();

            Dictionary<string, Person> Persons = new Dictionary<string, Person>();
            Dictionary<string, RelatesTo> relationshipstemp = new Dictionary<string, RelatesTo>();
            Dictionary<string, RelationshipTemp> relationships = new Dictionary<string, RelationshipTemp>();
            List<Node> nodes = new List<Node>();
            List<RelationshipEdge> edges = new List<RelationshipEdge>();

            var Collections = persons.TakeLast(1).ToArray();
            IEnumerable<object> RelationCollection;
            foreach (var rel in Collections.TakeLast(1))
            {
                RelationCollection = (IEnumerable<object>)rel;
                foreach (ExRam.Gremlinq.Core.GraphElements.Path relation in RelationCollection)
                {

                    var labels = relation.Labels.ToList();
                    var values = relation.Objects;
                    for (int i = 1; i < labels.Count; i++)
                    {
                        RelationshipLabels.Add(labels[i][0].ToString());
                    }
                    Guid sourceID = default;
                    Guid targetID = default;
                    for (int i = 1; i < values.Length; i++)
                    {
                        

                        if (values[i].GetType().ToString().Equals("DataAccess.Models.Person"))
                        {
                            var personObj = (Person)values[i];
                            if (!Persons.ContainsKey(personObj.ID.ToString()))
                            {
                                Persons.Add(personObj.ID.ToString(), personObj);
                            }


                        }
                        else if (values[i].GetType().ToString().Equals("DataAccess.Models.RelatesTo"))
                        {
                            var relationshipObj = (RelatesTo)values[i];
                            relationshipObj.FromId = ((Person)values[i-1]).ID;
                            relationshipObj.ToId = ((Person)values[i + 1]).ID;

                            if (!relationshipstemp.ContainsKey(relationshipObj.ID.ToString()))
                                {
                                   relationshipstemp.Add(relationshipObj.ID.ToString(), relationshipObj);
                                }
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
                rtemp.RelationshipType = rel.RelationshipType;
                rtemp.EcoMapLevel = rel.EcoMapLevel;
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
                RelationshipEdge edgeRel = new RelationshipEdge();
                edgeRel.FromID = _edge.FromId.ToString();
                edgeRel.ToID = _edge.ToId.ToString();
                edgeRel.RelationName = _edge.RelationshipType;
                edges.Add(edgeRel);

            }

            Output.Add("nodes", nodes);
            Output.Add("edges", edges);


            //return Ok(persons);
            return Ok(Output);

        }
        /// <summary>


        /// <summary>
        /// Get Person details based on PersonID 
        /// </summary>
        /// <param name="PersonID"></param>
        /// <returns></returns>
        [HttpGet("{PersonID}")]
        [SwaggerOperation("GetPersonByID")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(IEnumerable<Person>), description: "Success")]
        public async Task<IActionResult> GetPerson(string PersonID)
        {
            if (PersonID == null) { return BadRequest("Person Id is not valid"); }

            var response = await _genogramData.GetPersonById(PersonID);
            var _personCollection = new List<Person>();


            foreach (var result in response)
            {
               // Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
               // PersonV person = _mapper.GetPersonObj(result, _properties);
                _personCollection.Add(result);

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
        [SwaggerResponse(statusCode: 200, type: typeof(List<Person>), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> GetPersonByGuid([FromQuery][Required][RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid GUID)
        {
            if (GUID == null) { return BadRequest("Id is not valid"); }

            var response = await _genogramData.GetPersonByGUID(GUID);
            var _personCollection = new List<Person>();

            if(response != null)
            {
               // Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                //Person person = _mapper.GetPersonObj(result, _properties);
                _personCollection.Add(response);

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
        public async Task<IActionResult> UpsertPerson([FromBody] Person personV)
        {
            try
            {

                if (personV == null) { return BadRequest(); }

                var response = _genogramData.GetPersonByGUID(personV.ID);
                var _personCollection = new List<Person>();
                var results = await response;

                if (results!=null)
                {
                    //Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                    //Person person = _mapper.GetPersonObj(result, _properties);
                    _personCollection.Add(results);

                }




                if (_personCollection.Count() != 0)
                {
                    var updateResponse = await _genogramData.UpdatePerson(personV);
                    _personCollection.Clear();
                    if (updateResponse !=null)
                    {
                        //Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                        //Person person = _mapper.GetPersonObj(result, _properties);
                        _personCollection.Add(updateResponse);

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
                    if(createResponse != null)
                    {
                        //Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                       //Person person = _mapper.GetPersonObj(result, _properties);
                        _personCollection.Add(null);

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
                var _personCollection = new List<Person>();
                var results = await response;

                if (results !=null)
                {
                    //Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                    //Person person = _mapper.GetPersonObj(result, _properties);
                    _personCollection.Add(results);

                }




                if (_personCollection.Count() == 1)
                {
                    var response1 = await _genogramData.DeletePerson(_personCollection.First().ID);
                    var _response = _genogramData.GetPersonByGUID(_personCollection.First().ID);
                    var _results = await _response;

                    if ( _results!= null)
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
        

    }
}