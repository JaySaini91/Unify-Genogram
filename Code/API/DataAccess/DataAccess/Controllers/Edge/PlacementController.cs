//using Microsoft.AspNetCore.Mvc;
//using DataAccess.Models;
//using Microsoft.AspNetCore.Http;
//using System;
//using System.Collections.Generic;
//using System.Linq;
//using System.Threading.Tasks;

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
//using DataAccess.Models;
//using DataAccess.Controllers.Vertex;
//using DataAccess.Miscellaneous.Interfaces;

//namespace DataAccess.Controllers.Edge
//{
//    [Route("api/Genogram/Placement")]
//    [ApiController]
//    public class PlacementController : ControllerBase
//    {
//        private readonly IGenogramDataStore _genogramData;
//        private readonly IMapper _mapper;
//        public PlacementController(IGenogramDataStore genogramData,IMapper mapper)
//        {
//            _genogramData = genogramData;
//            _mapper = mapper;
//        }
//        /// <summary>
//        /// Get Placement details from GUID and To GUID
//        /// </summary>
//        /// <param name="FromGUID"></param>
//        /// <param name="ToGUID"></param>
//        /// <returns></returns>
//        [HttpGet]
//        [SwaggerOperation("GetPlacementByFromAndTo")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<PlacementE>), description: "Success")]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status404NotFound)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> GetPlacementByFromAndTo([FromQuery]
//                                                         [Required]
//                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid GUID for From GUID")]
//                                                          Guid FromGUID,
//                                                         [FromQuery]
//                                                         [Required]
//                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid GUID for TO GUID")]
//                                                        Guid ToGUID)
//        {


//            var response = await _genogramData.GetPlacementByGUID(FromGUID, ToGUID);
//            var _Collection = new List<PlacementE>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                PlacementE obj = GetPlacementObj(result, _properties);
//                _Collection.Add(obj);

//            }
//            return Ok(_Collection);


//        }
//        /// <summary>
//        /// Get Placement relation by primary key
//        /// </summary>
//        /// <param name="ID"></param>
//        /// <returns></returns>
//        [HttpGet("{ID}")]
//        [SwaggerOperation("GetPlacementByID")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<PlacementE>), description: "Success")]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status404NotFound)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> GetPlacmentByID([FromRoute]
//                                                         [Required]
//                                                         [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid ID")]
//                                                          Guid ID)
//        {


//            var response = await _genogramData.GetPlacementByID(ID);
//            var _Collection = new List<PlacementE>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                PlacementE obj = GetPlacementObj(result, _properties);
//                _Collection.Add(obj);

//            }
//            return Ok(_Collection);


//        }
//        [HttpPost]

//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> UpsertCarerHouseHold([FromBody] PlacementRequest placement)
//        {
//            try
//            {

//                if (placement == null) { return BadRequest(); }
//                else if (placement.from_person_id == placement.to_placementtype_id)
//                {
//                    return StatusCode(StatusCodes.Status400BadRequest, "Both FromID and ToID cannot be same.");
//                }

//                var fromResponse = await _genogramData.GetPersonByGUID(placement.from_person_id);
//                ResultSet<Dictionary<string,object>> toResponse;
//                var _Collection = new List<object>();

//                if (placement.placement_type.Equals("Carer"))
//                {
//                       toResponse = await _genogramData.GetCarerByGUID(placement.to_placementtype_id);
//                }
//                else
//                {
//                      toResponse = await _genogramData.GetServiceOutletByGUID(placement.to_placementtype_id);
//                }
                
                
                
//                if (fromResponse!=null)
//                {
//                    //Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                   // Person person = _mapper.GetPersonObj(result, _properties);
//                    _Collection.Add(fromResponse);
//                }
//                foreach (var result in toResponse)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    if (placement.placement_type.Equals("Carer"))
//                    {
//                        CarerV carer = CarerController.GetCarerObj(result, _properties);
//                        _Collection.Add(carer);
//                    }
//                    else
//                    {
//                        ServiceOutletV serviceoutlet = ServiceOutletController.GetServiceOutletObj(result, _properties);
//                        _Collection.Add(serviceoutlet);
//                    }

                        
//                }
//                if(_Collection.Count() != 2) {

//                    return StatusCode(StatusCodes.Status404NotFound, "Either FromID or ToID is not found in the database.");

//                }

//                var response = _genogramData.GetPlacementByGUID(placement.from_person_id, placement.to_placementtype_id);

//                _Collection.Clear();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    PlacementE obj = GetPlacementObj(result, _properties);
//                    _Collection.Add(obj);


//                }




//                if (_Collection.Count() == 1)
//                {
//                    var _obj = (PlacementE)_Collection.First();
//                    _obj.placement_type = placement.placement_type;
                    


//                    var updateResponse = await _genogramData.UpdatePlacement(_obj);
//                    _Collection.Clear();
//                    foreach (var result in updateResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        PlacementE obj = GetPlacementObj(result, _properties);

//                        _Collection.Add(obj);
                        

//                    }
//                    if (_Collection.Count() == 1)
//                    {
//                        return Ok(_Collection);
//                    }
                    
//                    return StatusCode(StatusCodes.Status400BadRequest, "Placement couldn't be created");

//                }
//                else if (_Collection.Count() == 0)
//                {
//                   var createResponse = await _genogramData.CreatePlacement(placement);
//                    _Collection.Clear();
//                    foreach (var result in createResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        PlacementE obj = GetPlacementObj(result, _properties);
                        
//                        _Collection.Add(obj);
                        


//                    }
//                    if (_Collection.Count() == 1)
//                    {
//                        return Ok(_Collection);
//                    }
                    
//                     return StatusCode(StatusCodes.Status400BadRequest, "Placement couldn't be created");
                    

                    
//                }
//                else
//                {
//                    return StatusCode(StatusCodes.Status400BadRequest, "Placement cannot be created as there are duplicate placements");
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
//        public async Task<IActionResult> DeletePlacement([FromRoute]
//                                                           [Required]
//                                                           [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid ID)
//        {
//            try
//            {



//                var response = _genogramData.GetPlacementByID(ID);
//                var _Collection = new List<PlacementE>();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    PlacementE obj = GetPlacementObj(result, _properties);
//                    _Collection.Add(obj);

//                }




//                if (_Collection.Count() == 1)
//                {
//                    var response1 =await _genogramData.DeletePlacement(_Collection.First().ID);
//                    var _response = _genogramData.GetPlacementByID(_Collection.First().ID);
                    
//                    var _results = await _response;
                    
//                    foreach (var _result in _results)
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Placement couldn't be deleted as there was internal problem");

//                    }
//                    return StatusCode(StatusCodes.Status200OK, "Placement deleted");
//                }
//                else
//                {

//                    return StatusCode(StatusCodes.Status400BadRequest, "Placement doesn't exists");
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
//        private static PlacementE GetPlacementObj(Dictionary<string, object> result, Dictionary<string, object> _properties)
//        {
//            PlacementE _obj = new PlacementE();

            
//            Guid _id;
//            Guid _fromId;
//            Guid _toId;




//            Guid.TryParse((string?)result.Where(x => x.Key.Equals("id")).Select(selector: x => x.Value).ToList().First(), out _id);
//            _obj.ID = _id;

//            Guid.TryParse((string?)result.Where(x => x.Key.Equals("inV")).Select(selector: x => x.Value).ToList().First(), out _fromId);
//            _obj.from_person_id = _fromId;

//            Guid.TryParse((string?)result.Where(x => x.Key.Equals("outV")).Select(selector: x => x.Value).ToList().First(), out _toId);
//            _obj.to_placementtype_id = _toId;
                        
//            _obj.placement_type = (string?)GetPropertyValue(_properties, "PlacementType");
            
           


//            return _obj;
//        }
//        #endregion
//    }
//}
