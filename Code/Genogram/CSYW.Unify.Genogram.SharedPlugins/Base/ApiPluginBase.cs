using CSYW.Unify.Common.Framework.Xrm;
using CSYW.Unify.Genogram.Shared.Models;
using Microsoft.Xrm.Sdk;
using System;
using System.Net;
using System.ServiceModel;
using CSYW.Unify.Common.Shared.Integration;

namespace CSYW.Unify.Genogram.Plugins
{
    public abstract class ApiPluginBase : BasicPluginBase
    { 
        private static string ProblemDetailsTypeD365 = "https://learn.microsoft.com/en-us/dotnet/api/microsoft.xrm.sdk.organizationservicefault?view=dataverse-sdk-latest";

        /// <summary>
        /// Generic exception handler for custom api plugins.
        /// Sets the specified output parameter with the error details.
        /// </summary>
        protected void HandleException(PluginProcessService processService, Exception ex,
            string pluginName, string functionName, string responseParameterName, string pluginFullName)
        {
            // Serialise the response DTOs to json.
            string responseJsonStr;

            if (ex.GetType() == typeof(FaultException<OrganizationServiceFault>))
            {
                processService.Trace($"Error: {ex.Message} {ex.StackTrace}");
                responseJsonStr = ApiHelper.ConvertDtoToJson(new ProblemDetails
                {
                    Detail = $"Error occurred in {pluginName}:{functionName}: {ex.Message}",
                    Status = HttpStatusCode.BadRequest,
                    Title = $"Error occurred with type defined '{nameof(OrganizationServiceFault)}', whilst attempting to execute Unify Dataverse Custom API using Plugin with fully qualified name: '{pluginFullName}'",
                    Type = ProblemDetailsTypeD365,
                    Instance = $"https://{processService.OrganizationName}.crm6.dynamics.com/XRMServices/2011/Organization.svc"
                });
            }
            else
            {
                processService.Trace($"Error: {ex}");
                responseJsonStr = ApiHelper.ConvertDtoToJson(new ProblemDetails
                {
                    Detail = $"Error occurred in plugin {pluginName}:{functionName}: {ex.Message}",
                    Status = HttpStatusCode.BadRequest,
                    Title = $"Error occurred with unhandled exception, whilst attempting to execute Unify Dataverse Custom API using Plugin with fully qualified name: '{pluginFullName}'",
                    Instance = $"https://{processService.OrganizationName}.crm6.dynamics.com/XRMServices/2011/Organization.svc"
                });
            }

            // Return the response payload.
            processService.Trace($"{functionName}: Json response character size is {(responseJsonStr?.Length ?? 0):n0}");
            processService.Trace($"{functionName}: Serialising error DTO to json");
            processService.OutputParameters[responseParameterName] = responseJsonStr;
        }
    }
}
