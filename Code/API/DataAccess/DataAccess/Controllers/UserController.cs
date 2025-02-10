using Genogram.Common.Data;
using Genogram.Common.Miscellaneous;
using Genogram.Common.Miscellaneous.Interfaces;
using Genogram.Common.Miscellaneous.Validations;
using Genogram.Common.Models;
using Genogram.Common.Options;
using ExRam.Gremlinq.Providers.CosmosDb;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Documents;
using Microsoft.Azure.Documents.SystemFunctions;
using Microsoft.Extensions.Options;
using Newtonsoft.Json;
using Swashbuckle.AspNetCore.Annotations;
using System.ComponentModel.DataAnnotations;
using System.Net;
using static Genogram.Common.Miscellaneous.Reference;
using Genogram.Common.Services;

namespace DataAccess.Controllers
{
    [ApiController]
    [Route("api/Security/User")]
    public class UserController : Controller
    {     
       

        private readonly ICosmosDbService _cosmosDBService;
        private readonly ILogger<UserController> _logger;
        private static string ERR_TITLE_BACKEND_AUTHENTICATION = "Unauthorised access to Genogram";
        private static string ERR_DETAIL_BACKEND_AUTHENTICATION = "Unauthorised access to Genogram. Please check credential and oauth token.";
        private static string ERR_NOTFOUND_BACKEND = "Resource not found in Genogram";
        private static string ERR_NOTFOUNDDETAIL_BACKEND = "Please check the input value or the resource doesn't exists in Genogram database";
        private static string ERR_TITLE_UNKNOWN = "Unexpected error";
        private static string ERR_DETAIL_UNKNOWN = "Exception has been logged for troubleshooting.";

        public UserController(ICosmosDbService cosmosDBService,ILogger<UserController> logger)
        {
            _cosmosDBService = cosmosDBService;
            _logger = logger;
            
            
        }
        
        [HttpPost]
        [UserHeader]
        [SwaggerOperation("UpsertUser")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(string), description: "Success")]
        [SwaggerResponse(statusCode: 201, type: typeof(string), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult> CreateUser()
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
                string userId = _cosmosDBService.userContext.UserId;


                //if (HttpContext.Request.Headers.TryGetValue("UserID", out var uid))
                //{
                //    userId = uid.ToString();

                //}

                var response = await _cosmosDBService.UpsertUser(userId);

                if (response != null)
                {
                    return Ok(string.Format("UserId {0} created or updated in the database", response.Id));
                }
                else
                {
                    _logger.LogError($"User Id could not be created for user {userId} in the genogram for correlation id {correlationalId}");
                    return BadRequest(string.Format("UserId {0} created or updated in the database", userId));
                }
            }
            catch(DocumentClientException ex)
            {
                _logger.LogError($"Internal error for correlation id {correlationalId} with error message {ex.ToString()}");
                return ProcessDocumentClientException(ex);
            }
            


        }
        [HttpDelete]
        [UserHeader]
        [SwaggerOperation("DeleteUser")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 204, type: typeof(string), description: "Success")]
        [SwaggerResponse(statusCode: 200, type: typeof(string), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult> DeleteUser()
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
                string userId = _cosmosDBService.userContext.UserId;

                var response = await _cosmosDBService.DeleteUser(userId);

                if (response != null && response.StatusCode == HttpStatusCode.NoContent)
                {
                    return Ok(string.Format("UserId  {0} deleted in the database.", userId));
                }
                else
                {
                    _logger.LogError($"User Id {userId} could not be deleted in the genogram for correlation id {correlationalId}");
                    return BadRequest(string.Format("UserId {0} did not delete in the database.", userId));
                }
            }
            catch (DocumentClientException ex)
            {
                _logger.LogError($"Internal error for correlation id {correlationalId} with error message {ex.ToString()}");
                return ProcessDocumentClientException(ex);
            }

        }

        [HttpGet]
        [UserHeader]
        [SwaggerOperation("GetUser")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(string), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult> GetUser()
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
                string userId = _cosmosDBService.userContext.UserId;

                var response = await _cosmosDBService.GetUser(userId);

                if (response != null)
                {
                    //return Ok(string.Format("UserId details in the database:{0}", response.ToString()));
                    return Ok(response);
                }
                else
                {
                    _logger.LogError($"User Id {userId} does not exist in the genogram for correlation id {correlationalId}");
                    return BadRequest(string.Format("UserId {0} doesn't exists in the database.", userId));
                }
            }
            catch (DocumentClientException ex)
            {
                _logger.LogError($"Internal error for correlation id {correlationalId} with error message {ex.ToString()}");
                return ProcessDocumentClientException(ex);
            }



        }
        internal ActionResult ProcessDocumentClientException(DocumentClientException ex)
        {
            ActionResult exObj;
            switch (ex.StatusCode)
            {
                case (HttpStatusCode?)StatusCodes.Status404NotFound:
                    exObj = StatusCode(StatusCodes.Status404NotFound, new CustomErrorModel
                    {
                        Detail = ERR_NOTFOUND_BACKEND,
                        Title = ERR_NOTFOUNDDETAIL_BACKEND,
                        Status = StatusCodes.Status404NotFound,
                        Type = "",
                        Instance = ""
                    });
                    break;
                case (HttpStatusCode?)StatusCodes.Status500InternalServerError:
                    exObj = StatusCode(StatusCodes.Status500InternalServerError, new CustomErrorModel
                    {
                        Detail =ex.Data.ToString(),
                        Title = "InternalError",
                        Status = StatusCodes.Status404NotFound,
                        Type = "",
                        Instance = ""
                    });
                    break;
                default:
                    exObj = new BadRequestObjectResult(new CustomErrorModel
                    {
                        Detail = ERR_DETAIL_UNKNOWN,
                        Title = ERR_TITLE_UNKNOWN,
                        Status = StatusCodes.Status400BadRequest,
                        Type = "",
                        Instance = ""
                    });
                    break;

            }
            return exObj;
        }
    }
}
