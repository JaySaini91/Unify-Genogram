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
using Gremlin.Net.Structure;
using DataAccess.Miscellaneous.Validations;
using DataAccess.Controllers.Vertex;
using System.Numerics;
using DataAccess.Miscellaneous.Interfaces;

namespace DataAccess.Controllers.Edge
{
    [Route("api/Genogram/Relationship")]
    [ApiController]
    public class RelationshipController : ControllerBase
    {
        private readonly IGenogramDataStore _genogramData;
        private readonly IMapper _mapper;
        public RelationshipController(IGenogramDataStore genogramData,IMapper mapper)
        {
            _genogramData = genogramData;
            _mapper = mapper;
        }
        /// <summary>
        /// Get Relationship details from GUID and To GUID
        /// </summary>
        /// <param name="FromGUID"></param>
        /// <param name="ToGUID"></param>
        /// <returns></returns>
        [HttpGet]
        [SwaggerOperation("GetRelationshipByFromAndTo")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(List<RelatesTo>), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> GetRelationshipByFromAndTo([FromQuery]
                                                         [Required]
                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid GUID for From GUID")]
                                                          Guid FromGUID,
                                                         [FromQuery]
                                                         [Required]
                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid GUID for TO GUID")]
                                                        Guid ToGUID)
        {


            var response = await _genogramData.GetRelationshipByGUID(FromGUID, ToGUID);
            var _relationshipCollection = new List<RelatesTo>();


            foreach (var result in response)
            {
                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                RelatesTo _relation = GetRelationshipObj(result, _properties);
                _relationshipCollection.Add(_relation);

            }
            return Ok(_relationshipCollection);


        }
        /// <summary>
        /// Get Relationship details by primary key
        /// </summary>
        /// <param name="ID"></param>
        /// <returns></returns>
        [HttpGet("{ID}")]
        [SwaggerOperation("GetRelationshipByID")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(List<RelatesTo>), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> GetRelationshipByID([FromRoute]
                                                         [Required]
                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid ID")]
                                                          Guid ID)
        {


            var response = await _genogramData.GetRelationshipByID(ID);
            var _relationshipCollection = new List<RelatesTo>();


            foreach (var result in response)
            {
                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                RelatesTo _relation = GetRelationshipObj(result, _properties);
                _relationshipCollection.Add(_relation);

            }
            return Ok(_relationshipCollection);


        }
        [HttpPost]

        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> UpsertRelationship([FromBody] RelationshipRequest relationship)
        {
            try
            {

                if (relationship == null) { return BadRequest(); }
                else if (relationship.FromId == relationship.ToId)
                {
                    return StatusCode(StatusCodes.Status400BadRequest, "Both FromID and ToID cannot be same.");
                }

                var fromResponse = await _genogramData.GetPersonByGUID(relationship.FromId);
                var toResponse = await _genogramData.GetPersonByGUID(relationship.ToId);
                var _personCollection = new List<Person>();
                
                if ( fromResponse!=null)
                {
                    //Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                    //Person person = _mapper.GetPersonObj(result, _properties);
                    _personCollection.Add(fromResponse);
                }
                if (toResponse!=null)
                {
                   // Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                    //Person person = _mapper.GetPersonObj(result, _properties);
                    _personCollection.Add(toResponse);
                }
                if(_personCollection.Count != 2) {

                    return StatusCode(StatusCodes.Status404NotFound, "Either FromID or ToID is not found in the database.");

                }

                var response = _genogramData.GetRelationshipByGUID(relationship.FromId, relationship.ToId);

                var _relationshipCollection = new List<RelatesTo>();
                var results = await response;

                foreach (var result in results)
                {
                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                    RelatesTo relation = GetRelationshipObj(result, _properties);
                    _relationshipCollection.Add(relation);


                }




                if (_relationshipCollection.Count() == 1)
                {
                    var _relation = _relationshipCollection.First();
                    _relation.RelationshipType = relationship.RelationshipType;
                    _relation.EcoMapLevel = relationship.EcoMapLevel;


                    var updateResponse = await _genogramData.UpdateRelation(_relation);
                    _relationshipCollection.Clear();
                    foreach (var result in updateResponse)
                    {
                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                        RelatesTo relation = GetRelationshipObj(result, _properties);

                        _relationshipCollection.Add(relation);
                        

                    }
                    if (_relationshipCollection.Count() == 1)
                    {
                        return Ok(_relationshipCollection);
                    }
                    
                    return StatusCode(StatusCodes.Status400BadRequest, "Relationship couldn't be created");

                }
                else if (_relationshipCollection.Count() == 0)
                {
                   var createResponse = await _genogramData.CreateRelation(relationship);
                    _relationshipCollection.Clear();
                    foreach (var result in createResponse)
                    {
                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                        RelatesTo relation = GetRelationshipObj(result, _properties);
                        
                        _relationshipCollection.Add(relation);
                        


                    }
                    if (_relationshipCollection.Count() == 1)
                    {
                        return Ok(_relationshipCollection);
                    }
                    
                     return StatusCode(StatusCodes.Status400BadRequest, "Relationship couldn't be created");
                    

                    
                }
                else
                {
                    return StatusCode(StatusCodes.Status400BadRequest, "Relationship cannot be created as there are duplicate relationship");
                }

            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }





        }
        /// <summary>
        /// Delete Relationship between two people
        /// </summary>
        /// <param name="GUID"></param>
        /// <returns></returns>
        [HttpDelete("{ID}")]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> DeleteRelationship([FromRoute]
                                                           [Required]
                                                           [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid ID)
        {
            try
            {



                var response = _genogramData.GetRelationshipByID(ID);
                var _relationshipCollection = new List<RelatesTo>();
                var results = await response;

                foreach (var result in results)
                {
                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
                    RelatesTo person = GetRelationshipObj(result, _properties);
                    _relationshipCollection.Add(person);

                }




                if (_relationshipCollection.Count() == 1)
                {
                    var response1 =await _genogramData.DeleteRelation(_relationshipCollection.First().ID);
                    var _response = _genogramData.GetRelationshipByID(_relationshipCollection.First().ID);
                    var _personCollection = new List<Person>();
                    var _results = await _response;
                    
                    foreach (var _result in _results)
                    {
                        return StatusCode(StatusCodes.Status400BadRequest, "Relationship couldn't be deleted as there was internal problem");

                    }
                    return StatusCode(StatusCodes.Status200OK, "Relationship deleted");
                }
                else
                {

                    return StatusCode(StatusCodes.Status400BadRequest, "Relationship doesn't exists");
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
            object _element = _properties.FirstOrDefault(x => x.Key.Equals(value: PropertyName)).Value;
            if (_element != null)
            {
                //return ((Dictionary<string, object>)(_element as IEnumerable<object>).Last()).GetValueOrDefault("value");
                return _element;
            }
            else { return null; }

        }
        private static RelatesTo GetRelationshipObj(Dictionary<string, object> result, Dictionary<string, object> _properties)
        {
            RelatesTo _relation = new RelatesTo();

            Int64 _ecoMap = 0;
            Guid _id;
            Guid _fromId;
            Guid _toId;




            Guid.TryParse((string?)result.Where(x => x.Key.Equals("id")).Select(selector: x => x.Value).ToList().First(), out _id);
            _relation.ID = _id;

            Guid.TryParse((string?)result.Where(x => x.Key.Equals("inV")).Select(selector: x => x.Value).ToList().First(), out _fromId);
            _relation.FromId = _fromId;

            Guid.TryParse((string?)result.Where(x => x.Key.Equals("outV")).Select(selector: x => x.Value).ToList().First(), out _toId);
            _relation.ToId = _toId;
                        
            _relation.RelationshipType = (string?)GetPropertyValue(_properties, "RelationshipType");
            
            
            Int64.TryParse(GetPropertyValue(_properties, "EcoMapLevel").ToString(),out _ecoMap);
            _relation.EcoMapLevel = _ecoMap;


            return _relation;
        }
        #endregion
    }
}
