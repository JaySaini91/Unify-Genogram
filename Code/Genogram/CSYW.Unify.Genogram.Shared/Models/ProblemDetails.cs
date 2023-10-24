using Newtonsoft.Json;

namespace CSYW.Unify.Genogram.Shared.Models
{
    /// <summary>
    /// HTTP API Problem Details example as specified by IETF, known as RFC 7807 <see href="https://www.rfc-editor.org/rfc/rfc7807"/>.
    ///
    /// The response object should be similar to the one defined in ASP.NET Core 7.0 <see href="https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.mvc.problemdetails?view=aspnetcore-7.0"/>
    ///
    /// We are specified the object here rather than requiring to import MVC like libraries into a purely D365 plugin
    /// </summary>
    public class ProblemDetails
    {
        [JsonProperty("detail")]
        public string Detail { get; set; }

        [JsonProperty("extensions")]
        public System.Collections.Generic.IDictionary<string, object> Extensions { get; }

        /// <summary>
        /// For example, https://{processService.OrganizationName}.crm6.dynamics.com/XRMServices/2011/Organization.svc
        /// </summary>
        [JsonProperty("instance")]
        public string Instance { get; set; }

        /// <summary>
        /// For example, Error occurred with type defined '{nameof(OrganizationServiceFault)}', whilst attempting to execute Unify Dataverse Custom API using Plugin with fully qualified name: '{pluginFullName}'
        /// </summary>
        [JsonProperty("status")]
        public System.Net.HttpStatusCode Status { get; set; }

        /// <summary>
        /// For example, Error occurred with type defined '{nameof(OrganizationServiceFault)}', whilst attempting to execute Unify Dataverse Custom API using Plugin with fully qualified name: '{pluginFullName}'
        /// </summary>
        [JsonProperty("title")]
        public string Title { get; set; }

        /// <summary>
        /// For example, https://learn.microsoft.com/en-us/dotnet/api/microsoft.xrm.sdk.organizationservicefault?view=dataverse-sdk-latest
        /// </summary>
        [JsonProperty("type")]
        public string Type { get; set; }
    }
}
