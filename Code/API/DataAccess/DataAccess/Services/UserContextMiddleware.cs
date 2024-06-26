using DataAccess.Models;
using Microsoft.Azure.Documents;

namespace DataAccess.Services
{
    public class UserContextMiddleware
    {
        private readonly RequestDelegate _next;
        

        public UserContextMiddleware(RequestDelegate next)
        {
            _next = next;
        
        }

        public async Task InvokeAsync(HttpContext context,IServiceProvider serviceProvider)
        {
          
           
                var tokenService = context.RequestServices.GetRequiredService<ITokenService>();
                var userContext = context.RequestServices.GetRequiredService<UserContext>();  
                if (context.Request.Headers.TryGetValue("UserID", out var uid))
                {
                    userContext.UserId = uid.ToString();
                    
                }


                if (context.Request.Headers.TryGetValue("PermissionMode", out var permissionMode))
                {
                    if (int.TryParse(permissionMode.ToString(), out var mode))
                    {
                        userContext.PermissionMode = (PermissionMode)mode;
                        
                    }

                }
            //if (context.Request.Headers.TryGetValue("PartitionKey", out var partitionKey))
            //{

            //    userContext.PartitionKey = partitionKey.ToString();



            //}

            if (context.Request.Headers.TryGetValue("Token", out var Token))
                {

                     tokenService.Token = Token.ToString();

                    

                }


            await _next(context);
            
        }
    }

}
