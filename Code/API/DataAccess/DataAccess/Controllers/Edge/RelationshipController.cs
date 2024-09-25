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
using Microsoft.Azure.Documents.SystemFunctions;

namespace DataAccess.Controllers.Edge
{
    [Route("api/Edge/Relationship")]
    [ApiController]
    public class RelationshipController : ControllerBase
    {
        private readonly IGenogramDataStore _genogramData;
        private readonly IMapper _mapper;
        private readonly ILogger<RelationshipController> _logger;
        public RelationshipController(IGenogramDataStore genogramData, IMapper mapper, ILogger<RelationshipController> logger)
        {
            _genogramData = genogramData;
            _mapper = mapper;
            _logger = logger;
        }
        /// <summary>
        /// Get Relationship details from GUID and To GUID
        /// </summary>
        /// <param name="FromGUID"></param>
        /// <param name="ToGUID"></param>
        /// <returns></returns>
        [HttpGet]
        [DataHeader]
        [SwaggerOperation("GetRelationshipByFromAndTo")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(List<RelatesToE>), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<IEnumerable<RelatesToE>>> GetRelationshipByFromAndTo([FromQuery]
                                                         [Required]
                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid GUID for From GUID")]
                                                          Guid FromGUID,
                                                         [FromQuery]
                                                         [Required]
                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid GUID for TO GUID")]
                                                        Guid ToGUID)
        {

            string correlationalId;


            if (Request?.Headers == null || !Request.Headers.ContainsKey("x-correlation-id") || string.IsNullOrEmpty(Request.Headers["x-correlation-id"]))
            {
                correlationalId = Guid.NewGuid().ToString();
            }
            else
            {
                correlationalId = Request.Headers["x-correlation-id"].ToString();
            }
            var response = await _genogramData.GetRelationshipByGUID(FromGUID, ToGUID);
            var _relationshipCollection = new List<RelatesToE>();


            if (response != null) 
            {
                
                _relationshipCollection.Add(response);

            }
            else
            {
                _logger.LogError($"Person relationship is empty where from id : {FromGUID} and to id : {ToGUID} correlation id {correlationalId} ");
            }
            return Ok(_relationshipCollection);


        }
        /// <summary>
        /// Get Relationship details by primary key
        /// </summary>
        /// <param name="ID"></param>
        /// <returns></returns>
        [HttpGet("{ID}")]
        [DataHeader]
        [SwaggerOperation("GetRelationshipByID")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(List<RelatesToE>), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<IEnumerable<RelatesToE>>> GetRelationshipByID([FromRoute]
                                                         [Required]
                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid ID")]
                                                          Guid ID)
        {
            string correlationalId;


            if (Request?.Headers == null || !Request.Headers.ContainsKey("x-correlation-id") || string.IsNullOrEmpty(Request.Headers["x-correlation-id"]))
            {
                correlationalId = Guid.NewGuid().ToString();
            }
            else
            {
                correlationalId = Request.Headers["x-correlation-id"].ToString();
            }

            var response = await _genogramData.GetRelationshipByID(ID);
            var _relationshipCollection = new List<RelatesToE>();


            if (response != null)
            {

                _relationshipCollection.Add(response);

            }
            else
            {
                _logger.LogError($"Person relationship is empty with relationship id : {ID} correlation id {correlationalId} ");
            }
            return Ok(_relationshipCollection);


        }
        [HttpPost]
        [DataHeader]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [Produces("application/json")]
        public async Task<ActionResult<IEnumerable<RelatesToE>>> UpsertRelationship([FromBody] RelatesToE relationship)
        {
            string correlationalId;


            if (Request?.Headers == null || !Request.Headers.ContainsKey("x-correlation-id") || string.IsNullOrEmpty(Request.Headers["x-correlation-id"]))
            {
                correlationalId = Guid.NewGuid().ToString();
            }
            else
            {
                correlationalId = Request.Headers["x-correlation-id"].ToString();
            }
            try
            {

                if (relationship == null) {
                    _logger.LogError($"Person relationship is empty with correlation id {correlationalId} ");
                    return BadRequest(); 
                }
                else if (relationship.FromId == relationship.ToId)
                {
                    return StatusCode(StatusCodes.Status400BadRequest, "Both FromID and ToID cannot be same.");
                }
                
                var fromResponse = await _genogramData.GetPersonByGUID(relationship.FromId);
                var toResponse = await _genogramData.GetPersonByGUID(relationship.ToId);
                var _personCollection = new List<PersonV>();

                if (fromResponse != null)
                {

                    _personCollection.Add(fromResponse);
                }
                if (toResponse != null)
                {

                    _personCollection.Add(toResponse);
                }
                if (_personCollection.Count != 2)
                {
                    _logger.LogError($"Either FromID or ToID is not found in genogram for relationship id :{relationship.ID} with correlation id {correlationalId} ");

                    return StatusCode(StatusCodes.Status404NotFound, "Either FromID or ToID is not found in the database.");

                }

                var response = await _genogramData.GetRelationshipByGUID(relationship.FromId, relationship.ToId);

                var _relationshipCollection = new List<RelatesToE>();


                if (response != null)
                {

                    _relationshipCollection.Add(response);


                }




                if (_relationshipCollection.Count() == 1)
                {
                    var _relation = _relationshipCollection.First();
                    _relation.RelationshipType = relationship.RelationshipType;
                    _relation.EcoMapLevel = relationship.EcoMapLevel;


                    var updateResponse = await _genogramData.UpdateRelation(_relation);
                    _relationshipCollection.Clear();

                    if (updateResponse != null)
                    
                        {

                            _relationshipCollection.Add(updateResponse);


                        }
                        if (_relationshipCollection.Count() == 1)
                        {
                            return Ok(_relationshipCollection);
                        }
                   _logger.LogError($"Relationship couldn't be created in genogram for relationship id :{relationship.ID} with correlation id {correlationalId} ");
                    return BadRequest("Relationship couldn't be created");

                  }
                    else if (_relationshipCollection.Count() == 0)
                    {
                        var createResponse = await _genogramData.CreateRelation(relationship);
                        _relationshipCollection.Clear();
                        if (createResponse != null)
                        {


                            _relationshipCollection.Add(createResponse);



                        }
                        if (_relationshipCollection.Count() == 1)
                        {
                            return Ok(_relationshipCollection);
                        }
                    _logger.LogError($"Relationship couldn't be created in genogram for relationship id :{relationship.ID} with correlation id {correlationalId} ");
                    return BadRequest("Relationship couldn't be created");



                    }
                    else
                    {
                    _logger.LogError($"Relationship couldn't be created as there are duplicate relationship in genogram for relationship id :{relationship.ID} " +
                                    $"with correlation id {correlationalId} ");
                    return BadRequest("Relationship cannot be created as there are duplicate relationship");
                    }

                
            }
            catch (Exception ex)
            {
                _logger.LogError($"Relationship couldn't be created in genogram for relationship id :{relationship.ID} with correlation id {correlationalId} " +
                    $" as there was an error with message:{ex.Message}");
                return BadRequest(ex.Message);
            }





        }
        /// <summary>
        /// Delete Relationship between two people
        /// </summary>
        /// <param name="GUID"></param>
        /// <returns></returns> 
        [HttpDelete("{ID}")]
        [DataHeader]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [Produces("application/json")]
        public async Task<ActionResult> DeleteRelationship([FromRoute]
                                                           [Required]
                                                           [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid ID)
        {
            string correlationalId;


            if (Request?.Headers == null || !Request.Headers.ContainsKey("x-correlation-id") || string.IsNullOrEmpty(Request.Headers["x-correlation-id"]))
            {
                correlationalId = Guid.NewGuid().ToString();
            }
            else
            {
                correlationalId = Request.Headers["x-correlation-id"].ToString();
            }
            try
            {



                var response = await _genogramData.GetRelationshipByID(ID);
                var _relationshipCollection = new List<RelatesToE>();
                

                if(response!=null)
                {
                   
                    _relationshipCollection.Add(response);

                }




                if (_relationshipCollection.Count() == 1)
                {
                    var response1 = await _genogramData.DeleteRelation(_relationshipCollection.First().ID);
                    var _response = await _genogramData.GetRelationshipByID(_relationshipCollection.First().ID);
                    var _personCollection = new List<PersonV>();
                    

                    if(_response!=null)
                    {
                        _logger.LogError($"relationship couldn't be deleted with id {ID} and with correlation id {correlationalId}");
                        return BadRequest("Relationship couldn't be deleted as there was internal problem");

                    }
                    return Ok("Relationship deleted");
                }
                else
                {
                    _logger.LogInformation($"Relationship doesn't exists with relationship id {ID} and with correlation id {correlationalId} ");
                    return NotFound("Relationship doesn't exists");
                }

            }
            catch (Exception ex)
            {
                _logger.LogError($"Relationship couldn't be deleted in genogram for relationship id :{ID} with correlation id {correlationalId} " +
                   $" as there was an error with message:{ex.Message}");
                return BadRequest(ex.Message);
            }

        }

        //#region "Helper Methods"
        //private static object? GetPropertyValue(Dictionary<string, object> _properties, string PropertyName)
        //{
        //    object _element = _properties.FirstOrDefault(x => x.Key.Equals(value: PropertyName)).Value;
        //    if (_element != null)
        //    {
        //        //return ((Dictionary<string, object>)(_element as IEnumerable<object>).Last()).GetValueOrDefault("value");
        //        return _element;
        //    }
        //    else { return null; }

        //}
        //private static RelatesTo GetRelationshipObj(Dictionary<string, object> result, Dictionary<string, object> _properties)
        //{
        //    RelatesTo _relation = new RelatesTo();

        //    Int64 _ecoMap = 0;
        //    Guid _id;
        //    Guid _fromId;
        //    Guid _toId;




        //    Guid.TryParse((string?)result.Where(x => x.Key.Equals("id")).Select(selector: x => x.Value).ToList().First(), out _id);
        //    _relation.ID = _id;

        //    Guid.TryParse((string?)result.Where(x => x.Key.Equals("inV")).Select(selector: x => x.Value).ToList().First(), out _fromId);
        //    _relation.FromId = _fromId;

        //    Guid.TryParse((string?)result.Where(x => x.Key.Equals("outV")).Select(selector: x => x.Value).ToList().First(), out _toId);
        //    _relation.ToId = _toId;

        //    _relation.RelationshipType = (string?)GetPropertyValue(_properties, "RelationshipType");


        //    Int64.TryParse(GetPropertyValue(_properties, "EcoMapLevel").ToString(), out _ecoMap);
        //    _relation.EcoMapLevel = _ecoMap;


        //    return _relation;
        //}
        //#endregion
    }
}
