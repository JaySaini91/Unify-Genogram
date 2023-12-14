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

//namespace DataAccess.Controllers.Vertex
//{
//    [ApiController]
//    [Route("api/Genogram/HouseHold")]
//    [Produces(MediaTypeNames.Application.Json)]

//    public class HouseHoldController : ControllerBase
//    {
//        private readonly IGenogramDataStore _genogramData;
//        public HouseHoldController(IGenogramDataStore genogramData)
//        {
//            _genogramData = genogramData;
//        }


//        /// <summary>
//        /// Get Carer details based on carer name
//        /// </summary>
//        /// <param name="PersonName"></param>
//        /// <returns></returns>
//        [HttpGet("{PersonName}")]
//        [SwaggerOperation("GetCarerName")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<CarerV>), description: "Success")]
//        public async Task<IActionResult> GetHouseHold(string PersonName)
//        {
//            if (PersonName == null) { return BadRequest("Carer name is not valid"); }

//            var response = await _genogramData.GetHouseHoldByName(PersonName);
//            var _Collection = new List<HouseHoldV>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                HouseHoldV obj = GetHouseholdObj(result, _properties);
//                _Collection.Add(obj);

//            }
//            return Ok(_Collection);


//        }
//        /// <summary>
//        /// Get household details based on guid
//        /// </summary>
//        /// <param name="GUID"></param>
//        /// <returns></returns>
//        [HttpGet]
//        [SwaggerOperation("GetHouseHoldByGuid")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<CarerV>), description: "Success")]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status404NotFound)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> GetHouseHoldByGuid([FromQuery][Required][RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid GUID)
//        {
//            if (GUID == null) { return BadRequest("Id is not valid"); }

//            var response = await _genogramData.GetHouseHoldByGUID(GUID);
//            var _Collection = new List<HouseHoldV>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                HouseHoldV obj = GetHouseholdObj(result, _properties);
//                _Collection.Add(obj);

//            }
//            return Ok(_Collection);


//        }

//        /// <summary>
//        /// Get household details based on person id
//        /// </summary>
//        /// <param name="PersonName"></param>
//        /// <returns></returns>
//        [HttpGet("name/{PersonName}")]
//        [SwaggerOperation("GetHouseHoldByName")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<CarerV>), description: "Success")]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status404NotFound)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> GetHouseHoldByName([FromRoute][Required] string PersonName)
//        {
//            if (PersonName == null) { return BadRequest("Id is not valid"); }

//            var response = await _genogramData.GetHouseHoldByName(PersonName);
//            var _Collection = new List<HouseHoldV>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                HouseHoldV obj = GetHouseholdObj(result, _properties);
//                _Collection.Add(obj);

//            }
//            return Ok(_Collection);


//        }

//        /// <summary>
//        /// Upsert House hold details, if doesn't exists, it just creates the house hold vertex
//        /// </summary>
//        /// <param name="carerV"></param>
//        /// <returns></returns>

//        [HttpPost]

//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> UpsertHouseHold([FromBody] HouseHoldV householdV)
//        {
//            try
//            {

//                if (householdV == null) { return BadRequest(); }

//                var response = _genogramData.GetHouseHoldByGUID(householdV.ID);
//                var _Collection = new List<HouseHoldV>();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    HouseHoldV obj = GetHouseholdObj(result, _properties);
//                    _Collection.Add(obj);

//                }




//                if (_Collection.Count() != 0)
//                {
//                    var updateResponse = await _genogramData.UpdateHouseHold(householdV);
//                    _Collection.Clear();
//                    foreach (var result in updateResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        HouseHoldV obj = GetHouseholdObj(result, _properties);
//                        _Collection.Add(obj);

//                    }
//                    if (_Collection.Count() == 1)
//                    {
//                        return Ok(_Collection);
//                    }
//                    else
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Household couldn't be updated");
//                    }

                    

                    
//                }
//                else
//                {
//                   var createResponse= await _genogramData.CreateHouseHold(householdV);
//                    _Collection.Clear();
//                    foreach (var result in createResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        HouseHoldV obj = GetHouseholdObj(result, _properties);
//                        _Collection.Add(obj);

//                    }
//                    if (_Collection.Count() == 1)
//                    {
//                        return Ok(_Collection);
//                    }
//                    else
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Household couldn't be crated.");
//                    }
                    
//                }

//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message);
//            }





//        }
//        /// <summary>
//        /// Delete Household Vertex by providing GUID of the household
//        /// </summary>
//        /// <param name="GUID"></param>
//        /// <returns></returns>
//        [HttpDelete("{GUID}")]
//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> DeleteHouseHold([FromRoute]
//                                                           [Required]
//                                                           [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid GUID)
//        {
//            try
//            {



//                var response = _genogramData.GetHouseHoldByGUID(GUID);
//                var _Collection = new List<HouseHoldV>();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    HouseHoldV obj = GetHouseholdObj(result, _properties);
//                    _Collection.Add(obj);

//                }




//                if (_Collection.Count() == 1)
//                {
//                    var response1 = await _genogramData.DeleteHouseHold(_Collection.First().ID);
//                    var _response = _genogramData.GetHouseHoldByGUID(_Collection.First().ID);
//                    var _results = await _response;

//                    foreach (var _result in _results)
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Household couldn't be deleted as there was internal problem");

//                    }
//                    return StatusCode(StatusCodes.Status200OK, "Household deleted");
//                }
//                else
//                {

//                    return StatusCode(StatusCodes.Status400BadRequest, "Household doesn't exists");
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
//            object _dic = _properties.FirstOrDefault(x => x.Key.Equals(value: PropertyName)).Value;
//            if (_dic != null)
//            {
//                return ((Dictionary<string, object>)(_dic as IEnumerable<object>).Last()).GetValueOrDefault("value");
//            }
//            else { return null; }

//        }
//        public static HouseHoldV GetHouseholdObj(Dictionary<string, object> result, Dictionary<string, object> _properties)
//        {
//            HouseHoldV _obj = new HouseHoldV();
            
//            Guid _id;
//            Guid _personId;


//             Guid.TryParse(result.Where(x => x.Key.Equals("id" )).Select(selector: x => x.Value).ToList().First().ToString(),out _id);
//            _obj.ID=_id;

//            Guid.TryParse(GetPropertyValue(_properties, "PersonID").ToString(), out _personId);
//            _obj.person_ID = _personId;


            

//            _obj.person_name = (string)GetPropertyValue(_properties, "PersonName");

//           _obj.person_type = (string)GetPropertyValue(_properties, "PersonType");

//            _obj.address = (string?)GetPropertyValue(_properties, "Address");
            

//            return _obj;
//        }
//        #endregion

//    }
//}