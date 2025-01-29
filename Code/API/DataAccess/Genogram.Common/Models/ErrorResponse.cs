using Newtonsoft.Json;

namespace Genogram.Common.Models
{
    public class ErrorResponse
    {
        public ErrorResponse() { }
        public ErrorResponse(int statusCode, string message)
        {
            StatusCode = statusCode;
            Errors = new[] { message };
        }
        public int StatusCode { get; set; }
        public string[] Errors { get; set; }
    }
    public class CustomErrorModel 
    {
        [JsonProperty("detail", NullValueHandling = NullValueHandling.Ignore)]
        public string? Detail { get; set; }

        [JsonProperty("status", NullValueHandling = NullValueHandling.Ignore)]
        public int? Status { get; set; }

        [JsonProperty("title", NullValueHandling = NullValueHandling.Ignore)]
        public string? Title { get; set; }

        [JsonProperty("type", NullValueHandling = NullValueHandling.Ignore)]
        public string? Type { get; set; }

        [JsonProperty("instance", NullValueHandling = NullValueHandling.Ignore)]
        public string? Instance { get; set; }
    }
}
