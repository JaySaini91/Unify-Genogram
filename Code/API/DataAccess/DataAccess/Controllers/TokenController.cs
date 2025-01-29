using Azure;
using Genogram.Common.Helpers;
using Genogram.Common.Miscellaneous;
using Genogram.Common.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Documents;
using Microsoft.Azure.Documents.SystemFunctions;
using Polly;
using Swashbuckle.AspNetCore.Annotations;
using System;
using System.ComponentModel.DataAnnotations;
using System.Net;
using Genogram.Common.Services;

namespace DataAccess.Controllers
{
    [ApiController]
    [Route("api/Security/Token")]
    public class TokenController : Controller
    {
        private readonly ICosmosDbService _cosmosDBService;
        private readonly ITokenService _tokenService;
        private readonly ILogger<TokenController> _logger;
        private static string ERR_TITLE_BACKEND_AUTHENTICATION = "Unauthorised access to Genogram";
        private static string ERR_DETAIL_BACKEND_AUTHENTICATION = "Unauthorised access to Genogram. Please check credential and oauth token.";
        private static string ERR_NOTFOUND_BACKEND = "Resource not found in Genogram";
        private static string ERR_NOTFOUNDDETAIL_BACKEND = "Please check the input value or the resource doesn't exists in Genogram database";
        private static string ERR_TITLE_UNKNOWN = "Unexpected error";
        private static string ERR_DETAIL_UNKNOWN = "Exception has been logged for troubleshooting.";
        public TokenController(ICosmosDbService cosmosDBService,ITokenService tokenService, ILogger<TokenController> logger)
        {
            _cosmosDBService = cosmosDBService;
            _tokenService = tokenService;
            _logger = logger;
        }
        [HttpGet]
        [PermissionHeader]
        [SwaggerOperation("GetToken")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(string), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public ActionResult<dynamic?> GetToken()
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

                string? partitionKey = _cosmosDBService.userContext.PartitionKey;
                if (!string.IsNullOrEmpty(userId))

                {
                    int permissionType = 0;
                    permissionType = (int)_cosmosDBService.userContext.PermissionMode;
                    string? token;
                    var _partitionKey = PartitionKeyHelper.Parse(partitionKey);
                    if (_partitionKey != null)
                        token =  _tokenService.GetToken(userId, permissionType, partitionKey);
                    else
                        token = _tokenService.GetToken(userId, permissionType, null);

                    Token rs = new Token();
                    rs.ResourceToken = token;
                    return Ok(rs);
                }
                
                else
                {
                    _logger.LogError($"User id is empty for correlation id {correlationalId}");
                    return BadRequest("UserId cannot be empty");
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
                        Detail = ex.Data.ToString(),
                        Title = "InternalError",
                        Status = StatusCodes.Status404NotFound,
                        Type = "",
                        Instance = ""
                    });
                    break;
                default:
                    exObj = new BadRequestObjectResult(new CustomErrorModel
                    {
                        Detail = ex.ToString(),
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
