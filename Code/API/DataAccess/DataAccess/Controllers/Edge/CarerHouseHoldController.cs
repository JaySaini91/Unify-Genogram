//using Microsoft.AspNetCore.Mvc;
//using DataAccess.Models;
//using Microsoft.AspNetCore.Http;
//using System;
//using System.Collections.Generic;
//using System.Linq;
//using System.Threading.Tasks;
//using DataAccess.Models;
//using DataAccess.Data;
//using DataAccess.Miscellaneous;
//using System.Net.Mime;
//using Gremlin.Net.Driver;
//using Newtonsoft.Json;
//using System.Text.RegularExpressions;
//using Newtonsoft.Json.Linq;
//using System.Runtime.InteropServices;
//using System.Text;
//using Gremlin.Net.Process.Traversal;
//using Swashbuckle.AspNetCore.Annotations;
//using System.ComponentModel.DataAnnotations;
//using Gremlin.Net.Structure;
//using DataAccess.Miscellaneous.Validations;
//using DataAccess.Controllers.Vertex;
//using System.Numerics;

//namespace DataAccess.Controllers.Edge
//{
//    [Route("api/Genogram/CarerHouseHold")]
//    [ApiController]
//    public class CarerHouseHoldController : ControllerBase
//    {
//        private readonly IGenogramDataStore _genogramData;
//        public CarerHouseHoldController(IGenogramDataStore genogramData)
//        {
//            _genogramData = genogramData;
//        }
//        /// <summary>
//        /// Get Carer house hold details from GUID and To GUID
//        /// </summary>
//        /// <param name="FromGUID"></param>
//        /// <param name="ToGUID"></param>
//        /// <returns></returns>
//        [HttpGet]
//        [SwaggerOperation("GetCarerHouseHoldByFromAndTo")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<CarerHouseHoldE>), description: "Success")]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status404NotFound)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> GetCarerHouseHoldByFromAndTo([FromQuery]
//                                                         [Required]
//                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid GUID for From GUID")]
//                                                          Guid FromGUID,
//                                                         [FromQuery]
//                                                         [Required]
//                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid GUID for TO GUID")]
//                                                        Guid ToGUID)
//        {


//            var response = await _genogramData.GetCarerHouseHoldByGUID(FromGUID, ToGUID);
//            var _Collection = new List<CarerHouseHoldE>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                CarerHouseHoldE obj = GetCarerHouseHoldObj(result, _properties);
//                _Collection.Add(obj);

//            }
//            return Ok(_Collection);


//        }
//        /// <summary>
//        /// Get Relationship details by primary key
//        /// </summary>
//        /// <param name="ID"></param>
//        /// <returns></returns>
//        [HttpGet("{ID}")]
//        [SwaggerOperation("GetCarerHouseHoldByID")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<RelatesTo>), description: "Success")]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status404NotFound)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> GetCarerHouseHoldByID([FromRoute]
//                                                         [Required]
//                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid ID")]
//                                                          Guid ID)
//        {


//            var response = await _genogramData.GetCarerHouseHoldByID(ID);
//            var _Collection = new List<CarerHouseHoldE>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                CarerHouseHoldE obj = GetCarerHouseHoldObj(result, _properties);
//                _Collection.Add(obj);

//            }
//            return Ok(_Collection);


//        }
//        [HttpPost]

//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> UpsertCarerHouseHold([FromBody] CarerHouseHoldRequest carerHouseHold)
//        {
//            try
//            {

//                if (carerHouseHold == null) { return BadRequest(); }
//                else if (carerHouseHold.from_carer_id == carerHouseHold.to_household_id)
//                {
//                    return StatusCode(StatusCodes.Status400BadRequest, "Both FromID and ToID cannot be same.");
//                }

//                var fromResponse = await _genogramData.GetCarerByGUID(carerHouseHold.from_carer_id);
//                var toResponse = await _genogramData.GetHouseHoldByGUID(carerHouseHold.to_household_id);
//                var _Collection = new List<object>();
                
//                foreach (var result in fromResponse)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    CarerV carer = CarerController.GetCarerObj(result, _properties);
//                    _Collection.Add(carer);
//                }
//                foreach (var result in toResponse)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    HouseHoldV household = HouseHoldController.GetHouseholdObj(result, _properties);
//                    _Collection.Add(household);
//                }
//                if(_Collection.Count() != 2) {

//                    return StatusCode(StatusCodes.Status404NotFound, "Either FromID or ToID is not found in the database.");

//                }

//                var response = _genogramData.GetCarerHouseHoldByGUID(carerHouseHold.from_carer_id, carerHouseHold.to_household_id);

//                _Collection.Clear();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    CarerHouseHoldE obj = GetCarerHouseHoldObj(result, _properties);
//                    _Collection.Add(obj);


//                }




//                if (_Collection.Count() == 1)
//                {
//                    var _obj = (CarerHouseHoldE)_Collection.First();
//                    _obj.relationship_to_carer = carerHouseHold.relationship_to_carer;
                    


//                    var updateResponse = await _genogramData.UpdateCarerHouseHold(_obj);
//                    _Collection.Clear();
//                    foreach (var result in updateResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        CarerHouseHoldE obj = GetCarerHouseHoldObj(result, _properties);

//                        _Collection.Add(obj);
                        

//                    }
//                    if (_Collection.Count() == 1)
//                    {
//                        return Ok(_Collection);
//                    }
                    
//                    return StatusCode(StatusCodes.Status400BadRequest, "Carer house hold couldn't be created");

//                }
//                else if (_Collection.Count() == 0)
//                {
//                   var createResponse = await _genogramData.CreateCarerHouseHold(carerHouseHold);
//                    _Collection.Clear();
//                    foreach (var result in createResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        CarerHouseHoldE obj = GetCarerHouseHoldObj(result, _properties);
                        
//                        _Collection.Add(obj);
                        


//                    }
//                    if (_Collection.Count() == 1)
//                    {
//                        return Ok(_Collection);
//                    }
                    
//                     return StatusCode(StatusCodes.Status400BadRequest, "Carer House hold couldn't be created");
                    

                    
//                }
//                else
//                {
//                    return StatusCode(StatusCodes.Status400BadRequest, "Carer house hold cannot be created as there are duplicate carer house holds");
//                }

//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message);
//            }





//        }
//        /// <summary>
//        /// Delete Carer house holds between carer and house holds
//        /// </summary>
//        /// <param name="GUID"></param>
//        /// <returns></returns>
//        [HttpDelete("{ID}")]
//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> DeleteCarerHouseHold([FromRoute]
//                                                           [Required]
//                                                           [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid ID)
//        {
//            try
//            {



//                var response = _genogramData.GetCarerHouseHoldByID(ID);
//                var _Collection = new List<CarerHouseHoldE>();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    CarerHouseHoldE obj = GetCarerHouseHoldObj(result, _properties);
//                    _Collection.Add(obj);

//                }




//                if (_Collection.Count() == 1)
//                {
//                    var response1 =await _genogramData.DeleteCarerHouseHold(_Collection.First().ID);
//                    var _response = _genogramData.GetCarerHouseHoldByID(_Collection.First().ID);
                    
//                    var _results = await _response;
                    
//                    foreach (var _result in _results)
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Carer household couldn't be deleted as there was internal problem");

//                    }
//                    return StatusCode(StatusCodes.Status200OK, "Carer house hold deleted");
//                }
//                else
//                {

//                    return StatusCode(StatusCodes.Status400BadRequest, "Carer house hold doesn't exists");
//                }

//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message);
//            }

//        }

//        #region "Helper Methods"
//        private static object? GetPropertyValue(Dictionary<string, object> _properties, string PropertyName)
//        {
//            object _element = _properties.FirstOrDefault(x => x.Key.Equals(value: PropertyName)).Value;
//            if (_element != null)
//            {
//                //return ((Dictionary<string, object>)(_element as IEnumerable<object>).Last()).GetValueOrDefault("value");
//                return _element;
//            }
//            else { return null; }

//        }
//        private static CarerHouseHoldE GetCarerHouseHoldObj(Dictionary<string, object> result, Dictionary<string, object> _properties)
//        {
//            CarerHouseHoldE _relation = new CarerHouseHoldE();

//            Int64 _ecoMap = 0;
//            Guid _id;
//            Guid _fromId;
//            Guid _toId;




//            Guid.TryParse((string?)result.Where(x => x.Key.Equals("id")).Select(selector: x => x.Value).ToList().First(), out _id);
//            _relation.ID = _id;

//            Guid.TryParse((string?)result.Where(x => x.Key.Equals("inV")).Select(selector: x => x.Value).ToList().First(), out _fromId);
//            _relation.from_carer_id = _fromId;

//            Guid.TryParse((string?)result.Where(x => x.Key.Equals("outV")).Select(selector: x => x.Value).ToList().First(), out _toId);
//            _relation.to_household_id = _toId;
                        
//            _relation.relationship_to_carer = (string?)GetPropertyValue(_properties, "RelationshipToCarer");
            
           


//            return _relation;
//        }
//        #endregion
//    }
//}
