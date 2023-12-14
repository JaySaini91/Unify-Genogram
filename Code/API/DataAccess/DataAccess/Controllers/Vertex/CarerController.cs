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
//    [Route("api/Genogram/Carer")]
//    [Produces(MediaTypeNames.Application.Json)]

//    public class CarerController : ControllerBase
//    {
//        private readonly IGenogramDataStore _genogramData;
//        public CarerController(IGenogramDataStore genogramData)
//        {
//            _genogramData = genogramData;
//        }
        
     
//        /// <summary>
//        /// Get Carer details based on carer name
//        /// </summary>
//        /// <param name="CarerName"></param>
//        /// <returns></returns>
//        [HttpGet("{CarerName}")]
//        [SwaggerOperation("GetCarerName")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<CarerV>), description: "Success")]
//        public async Task<IActionResult> GetCarer(string CarerName)
//        {
//            if (CarerName == null) { return BadRequest("Carer name is not valid"); }

//            var response = await _genogramData.GetCarerByName(CarerName);
//            var _carerCollection = new List<CarerV>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                CarerV carer = GetCarerObj(result, _properties);
//                _carerCollection.Add(carer);

//            }
//            return Ok(_carerCollection);


//        }
//        /// <summary>
//        /// Get person details based on guid
//        /// </summary>
//        /// <param name="GUID"></param>
//        /// <returns></returns>
//        [HttpGet]
//        [SwaggerOperation("GetCarerByGuid")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<CarerV>), description: "Success")]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status404NotFound)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> GetCarerByGuid([FromQuery][Required][RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid GUID)
//        {
//            if (GUID == null) { return BadRequest("Id is not valid"); }

//            var response = await _genogramData.GetCarerByGUID(GUID);
//            var _carerCollection = new List<CarerV>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                CarerV carer = GetCarerObj(result, _properties);
//                _carerCollection.Add(carer);

//            }
//            return Ok(_carerCollection);


//        }

//        /// <summary>
//        /// Upsert carer details, if doesn't exists, it just creates the carer vertex
//        /// </summary>
//        /// <param name="carerV"></param>
//        /// <returns></returns>

//        [HttpPost]

//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> UpsertCarer([FromBody] CarerV carerV)
//        {
//            try
//            {

//                if (carerV == null) { return BadRequest(); }

//                var response = _genogramData.GetCarerByGUID(carerV.ID);
//                var _carerCollection = new List<CarerV>();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    CarerV carer = GetCarerObj(result, _properties);
//                    _carerCollection.Add(carer);

//                }




//                if (_carerCollection.Count() != 0)
//                {
//                    var updateResponse = await _genogramData.UpdateCarer(carerV);
//                    _carerCollection.Clear();
//                    foreach (var result in updateResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        CarerV carer = GetCarerObj(result, _properties);
//                        _carerCollection.Add(carer);

//                    }
//                    if (_carerCollection.Count() == 1)
//                    {
//                        return Ok(_carerCollection);
//                    }
//                    else
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Carer couldn't be updated");
//                    }

                    

                    
//                }
//                else
//                {
//                   var createResponse= await _genogramData.CreateCarer(carerV);
//                    _carerCollection.Clear();
//                    foreach (var result in createResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        CarerV carer = GetCarerObj(result, _properties);
//                        _carerCollection.Add(carer);

//                    }
//                    if (_carerCollection.Count() == 1)
//                    {
//                        return Ok(_carerCollection);
//                    }
//                    else
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Carere couldn't be crated.");
//                    }
                    
//                }

//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message);
//            }





//        }
//        /// <summary>
//        /// Delete Person Vertex by providing GUID of the person
//        /// </summary>
//        /// <param name="GUID"></param>
//        /// <returns></returns>
//        [HttpDelete("{GUID}")]
//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> DeleteCarer([FromRoute]
//                                                           [Required]
//                                                           [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid GUID)
//        {
//            try
//            {



//                var response = _genogramData.GetCarerByGUID(GUID);
//                var _carerCollection = new List<CarerV>();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    CarerV carer = GetCarerObj(result, _properties);
//                    _carerCollection.Add(carer);

//                }




//                if (_carerCollection.Count() == 1)
//                {
//                    var response1 = await _genogramData.DeleteCarer(_carerCollection.First().ID);
//                    var _response = _genogramData.GetCarerByGUID(_carerCollection.First().ID);
//                    var _results = await _response;

//                    foreach (var _result in _results)
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Carer couldn't be deleted as there was internal problem");

//                    }
//                    return StatusCode(StatusCodes.Status200OK, "Carer deleted");
//                }
//                else
//                {

//                    return StatusCode(StatusCodes.Status400BadRequest, "Carer doesn't exists");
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
//        public static CarerV GetCarerObj(Dictionary<string, object> result, Dictionary<string, object> _properties)
//        {
//            CarerV _carer = new CarerV();
//            Int64 _age = 0;
//            Guid _id;




//             Guid.TryParse(result.Where(x => x.Key.Equals("id" )).Select(selector: x => x.Value).ToList().First().ToString(),out _id);
//            _carer.ID =_id;

//            _carer.carer_name = (string)GetPropertyValue(_properties, "CarerName");
             
//            _carer.carer_type = (string)GetPropertyValue(_properties, "CarerType");

//           _carer.carer_entity_type = (string?)GetPropertyValue(_properties, "CarerEntityType");

//            _carer.carer_entity_status = (string?)GetPropertyValue(_properties, "CarerEntityStatus");
//            _carer.care_entity_serviceoutlet = (string?)GetPropertyValue(_properties, "CarerEntityServiceOutlet");

//            return _carer;
//        }
//        #endregion

//    }
//}