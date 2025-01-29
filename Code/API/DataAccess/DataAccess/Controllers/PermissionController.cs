using Azure;
using Genogram.Common.Helpers;
using Genogram.Common.Miscellaneous;
using Genogram.Common.Models;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Azure.Documents;
using Microsoft.Azure.Documents.Client;
using Microsoft.Azure.Documents.SystemFunctions;
using Newtonsoft.Json;
using Polly;
using Swashbuckle.AspNetCore.Annotations;
using System.Net;
using System.Security;
using Genogram.Common.Services;

namespace DataAccess.Controllers
{
    [ApiController]
    [Route("api/Security/Permission")]
    public class PermissionController : Controller
    {
        private readonly ICosmosDbService _cosmosDBService;
        private readonly ILogger<PermissionController> _logger;
        private static string ERR_TITLE_BACKEND_AUTHENTICATION = "Unauthorised access to Genogram";
        private static string ERR_DETAIL_BACKEND_AUTHENTICATION = "Unauthorised access to Genogram. Please check credential and oauth token.";
        private static string ERR_NOTFOUND_BACKEND = "Resource not found in Genogram";
        private static string ERR_NOTFOUNDDETAIL_BACKEND = "Please check the input value or the resource doesn't exists in Genogram database";
        private static string ERR_TITLE_UNKNOWN = "Unexpected error";
        private static string ERR_DETAIL_UNKNOWN = "Exception has been logged for troubleshooting.";
        public PermissionController(ICosmosDbService cosmosDBService, ILogger<PermissionController> logger)
        {
            _cosmosDBService = cosmosDBService;
            _logger = logger;
        }
        [HttpPost]
        [PermissionHeader]
        [SwaggerOperation("UpsertPermission")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(string), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult> UpsertPermission()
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
                    var _partitionKey = PartitionKeyHelper.Parse(partitionKey);

                    ResourceResponse<Permission>? response;
                    if (_partitionKey!=null)
                        response = await _cosmosDBService.UpsertPermission(userId, permissionType, _partitionKey);
                    else
                        response = await _cosmosDBService.UpsertPermission(userId, permissionType, null);

                    if (response != null && (response.StatusCode == HttpStatusCode.Created
                                               || response.StatusCode == HttpStatusCode.OK))
                    {
                        return Ok(response.Resource);
                    }
                    else
                    {
                        _logger.LogError($"Permission {(PermissionMode)permissionType} could not created for user {userId} in the genogram for correlation id {correlationalId}");
                        return BadRequest(string.Format("Permission {0} could not created for user {1} in the database.", (PermissionMode)permissionType, userId));
                    }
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

        [HttpDelete]
        [PermissionHeader]
        [SwaggerOperation("DeletePermission")]
        [Produces("application/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(string), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult> DeletePermission()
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

                    PartitionKey? _partitionKey = null;
                    _partitionKey = PartitionKeyHelper.Parse(partitionKey);


                    ResourceResponse<Permission>? response;
                    if (_partitionKey != null)
                        response = await _cosmosDBService.DeletePermissionsForUser(userId, permissionType, _partitionKey);
                    else
                        response = await _cosmosDBService.DeletePermissionsForUser(userId, permissionType, null);


                    if (response != null)
                    {
                        return Ok(string.Format("Permission  {0} for user {1} is deleted in the database", (PermissionMode)permissionType, userId));
                    }
                    else
                    {
                        _logger.LogError($"Permission {(PermissionMode)permissionType} could not deleted for user {userId} in the genogram for correlation id {correlationalId}");
                        return BadRequest("Permission couldn't be deleted");
                    }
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



        [HttpGet]
        [PermissionHeader]
        [SwaggerOperation("GetPermission")]
        [Produces("text/json")]
        [SwaggerResponse(statusCode: 200, type: typeof(string), description: "Success")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<Permission>> GetPermission()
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
                    List<Permission> response = new List<Permission>();
                    PartitionKey? _partitionKey = null;
                    _partitionKey = PartitionKeyHelper.Parse(partitionKey);

                    if (permissionType == 0)
                    {

                        response = await _cosmosDBService.GetAllPermissions(userId, _partitionKey);
                        if (response != null)
                            
                            return  Ok(response);
                        else
                        {
                            _logger.LogError($"Permission {(PermissionMode)permissionType} could not found for user {userId} in the genogram for correlation id {correlationalId}");
                            return BadRequest("Permission couldn't be found in the database"); 
                        }
                    }
                    else
                    {
                        Permission? _permission;
                        if (_partitionKey != null)
                            _permission = await _cosmosDBService.GetPermission(userId, permissionType, _partitionKey);
                        else
                            _permission = await _cosmosDBService.GetPermission(userId, permissionType, null);


                        if (_permission != null)
                        {
                            response.Add(_permission);
                            return Ok(response);
                        }
                        else
                        {
                            _logger.LogError($"Permission {(PermissionMode)permissionType} could not found for user {userId} in the genogram for correlation id {correlationalId}");
                            return BadRequest("Permission couldn't be found in the database");
                        }

                    }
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
