using Genogram.Common.Models;
using ExRam.Gremlinq.Core;
using ExRam.Gremlinq.Providers.CosmosDb;
using ExRam.Gremlinq.Support.NewtonsoftJson;
using Microsoft.Azure.Cosmos;
using Genogram.Common.Services;
using Microsoft.Extensions.Configuration;

namespace Genogram.Common.Data
{
    public class GremlinQuerySourceFactory
    {
        private readonly IConfiguration _configuration;
        private readonly ITokenService _tokenManager;
        private readonly UserContext _userContext;
        


        public GremlinQuerySourceFactory(IConfiguration configuration, ITokenService tokenManager,UserContext userContext)
        {
            _configuration = configuration;
            _tokenManager = tokenManager;
            _userContext = userContext;
            
            
        }

        public IGremlinQuerySource Create()
        {
            if (_tokenManager.Token == null)
                _tokenManager.GetToken(_userContext.UserId, (int)_userContext.PermissionMode);

      
                
            
    
            return ConfigurableGremlinQuerySourceExtensions
                .UseCosmosDb<Genogram.Common.Models.Vertex, Genogram.Common.Models.Edge>(GremlinQuerySource.g,
                 (config) =>
                 {
                     return config.At<Genogram.Common.Models.Vertex>(
                         "wss://" + _configuration["CosmosDbSettings:Host"] + "/",
                         _configuration["CosmosDbSettings:DatabaseName"],
                         _configuration["CosmosDbSettings:ContainerName"])
                     .AuthenticateBy(_tokenManager.Token) // Call GetToken() dynamically
                     .WithPartitionKey(x => x.pk)
                     .UseNewtonsoftJson();
                 });
        }
    }
}
