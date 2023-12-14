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
//    [Route("api/Genogram/ServiceOutlet")]
//    [Produces(MediaTypeNames.Application.Json)]

//    public class ServiceOutletController : ControllerBase
//    {
//        private readonly IGenogramDataStore _genogramData;
//        public ServiceOutletController(IGenogramDataStore genogramData)
//        {
//            _genogramData = genogramData;
//        }


//        /// <summary>
//        /// Get Carer details based on carer name
//        /// </summary>
//        /// <param name="ServiceOutletName"></param>
//        /// <returns></returns>
//        [HttpGet("{ServiceOutletName}")]
//        [SwaggerOperation("GetServiceOutlet")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<ServiceOutletV>), description: "Success")]
//        public async Task<IActionResult> GetServiceOutlet(string ServiceOutletName)
//        {
//            if (ServiceOutletName == null) { return BadRequest("Carer name is not valid"); }

//            var response = await _genogramData.GetServiceOutletByName(ServiceOutletName);
//            var _Collection = new List<ServiceOutletV>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                ServiceOutletV obj = GetServiceOutletObj(result, _properties);
//                _Collection.Add(obj);

//            }
//            return Ok(_Collection);


//        }
//        /// <summary>
//        /// Get service outlet details based on guid
//        /// </summary>
//        /// <param name="GUID"></param>
//        /// <returns></returns>
//        [HttpGet]
//        [SwaggerOperation("GetServiceOutletByGuid")]
//        [Produces("application/json")]
//        [SwaggerResponse(statusCode: 200, type: typeof(List<ServiceOutletV>), description: "Success")]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status404NotFound)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> GetServiceOutletByGuid([FromQuery][Required][RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid GUID)
//        {
//            if (GUID == null) { return BadRequest("Id is not valid"); }

//            var response = await _genogramData.GetServiceOutletByGUID(GUID);
//            var _Collection = new List<ServiceOutletV>();


//            foreach (var result in response)
//            {
//                Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                ServiceOutletV obj = GetServiceOutletObj(result, _properties);
//                _Collection.Add(obj);

//            }
//            return Ok(_Collection);


//        }

       
//        /// <summary>
//        /// Upsert service outlet, if doesn't exists, it just creates the service outlet vertex
//        /// </summary>
//        /// <param name="serviceoutletV"></param>
//        /// <returns></returns>

//        [HttpPost]

//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> UpsertServiceOutlet([FromBody] ServiceOutletV serviceoutletV)
//        {
//            try
//            {

//                if (serviceoutletV == null) { return BadRequest(); }

//                var response = _genogramData.GetServiceOutletByGUID(serviceoutletV.ID);
//                var _Collection = new List<ServiceOutletV>();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    ServiceOutletV obj = GetServiceOutletObj(result, _properties);
//                    _Collection.Add(obj);

//                }




//                if (_Collection.Count() != 0)
//                {
//                    var updateResponse = await _genogramData.UpdateServiceOutlet(serviceoutletV);
//                    _Collection.Clear();
//                    foreach (var result in updateResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        ServiceOutletV obj =  GetServiceOutletObj(result, _properties);
//                        _Collection.Add(obj);

//                    }
//                    if (_Collection.Count() == 1)
//                    {
//                        return Ok(_Collection);
//                    }
//                    else
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Service outlet couldn't be updated");
//                    }

                    

                    
//                }
//                else
//                {
//                   var createResponse= await _genogramData.CreateServiceOutlet(serviceoutletV);
//                    _Collection.Clear();
//                    foreach (var result in createResponse)
//                    {
//                        Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                        ServiceOutletV obj = GetServiceOutletObj(result, _properties);
//                        _Collection.Add(obj);

//                    }
//                    if (_Collection.Count() == 1)
//                    {
//                        return Ok(_Collection);
//                    }
//                    else
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Service Outlet couldn't be crated.");
//                    }
                    
//                }

//            }
//            catch (Exception ex)
//            {
//                return BadRequest(ex.Message);
//            }





//        }
//        /// <summary>
//        /// Delete Service Outlet Vertex by providing GUID of the household
//        /// </summary>
//        /// <param name="GUID"></param>
//        /// <returns></returns>
//        [HttpDelete("{GUID}")]
//        [ProducesResponseType(StatusCodes.Status201Created)]
//        [ProducesResponseType(StatusCodes.Status200OK)]
//        [ProducesResponseType(StatusCodes.Status400BadRequest)]
//        public async Task<IActionResult> DeleteServiceOutlet([FromRoute]
//                                                           [Required]
//                                                           [RegexValidation(@"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$", ErrorMessage = "Invalid value for ID")] Guid GUID)
//        {
//            try
//            {



//                var response = _genogramData.GetServiceOutletByGUID(GUID);
//                var _Collection = new List<ServiceOutletV>();
//                var results = await response;

//                foreach (var result in results)
//                {
//                    Dictionary<string, object> _properties = (Dictionary<string, object>)result["properties"];
//                    ServiceOutletV obj = GetServiceOutletObj(result, _properties);
//                    _Collection.Add(obj);

//                }




//                if (_Collection.Count() == 1)
//                {
//                    var response1 = await _genogramData.DeleteServiceOutlet(_Collection.First().ID);
//                    var _response = _genogramData.GetServiceOutletByGUID(_Collection.First().ID);
//                    var _results = await _response;

//                    foreach (var _result in _results)
//                    {
//                        return StatusCode(StatusCodes.Status400BadRequest, "Service outlet couldn't be deleted as there was internal problem");

//                    }
//                    return StatusCode(StatusCodes.Status200OK, "Service Outlet deleted");
//                }
//                else
//                {

//                    return StatusCode(StatusCodes.Status400BadRequest, "Service Outlet doesn't exists");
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
//        public static ServiceOutletV GetServiceOutletObj(Dictionary<string, object> result, Dictionary<string, object> _properties)
//        {
//            ServiceOutletV _obj = new ServiceOutletV();
            
//            Guid _id;



//             Guid.TryParse(result.Where(x => x.Key.Equals("id" )).Select(selector: x => x.Value).ToList().First().ToString(),out _id);
//            _obj.ID=_id;
            
            

//            _obj.service_outlet = (string)GetPropertyValue(_properties, "ServiceOutletName");

//           _obj.service_outlet_alternate_name = (string)GetPropertyValue(_properties, "ServiceOutletAlternateName");

//            _obj.service_provider = (string?)GetPropertyValue(_properties, "ServiceProvider");
//            _obj.service_outlet_service_type = (string?)GetPropertyValue(_properties, "ServiceOutletServiceType");
//            _obj.business_unit_region = (string?)GetPropertyValue(_properties, "BusinessUnitRegion");


//            return _obj;
//        }
//        #endregion

//    }
//}