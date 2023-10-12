namespace DataAccess.Models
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
}
