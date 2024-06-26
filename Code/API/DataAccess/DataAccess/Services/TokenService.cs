using DataAccess.Models;
using DataAccess.Options;
using Microsoft.Extensions.Options;
using System.Linq;
using System.Linq.Expressions;

namespace DataAccess.Services
{

    public interface ITokenService
    {
        
        string? GetToken(string userid, int permissionType, string? partitionKey = null);
        
        string? Token { get; set; }
        
    }
    public class TokenService:ITokenService
    {
        private readonly ICosmosDbService _cosmosDbService;
        private readonly UserContext _userContext;
        private readonly IOptions<CosmosDBConfiguration> _config;
        private DateTime _expiryTime;

        public TokenService(ICosmosDbService cosmosDbService,IOptions<CosmosDBConfiguration> cosmosDBConfiguration)
        {
            _cosmosDbService = cosmosDbService;
            _config = cosmosDBConfiguration;
            
                
            

        }
        public string? Token { get; set; }
        public DateTime? expiryTime { get; }
        
      

        public  string? GetToken(string userid, int permissionType, string? partitionKey = null)
        {
            try
            {

                if (Token == null || DateTime.UtcNow >= _expiryTime)
                {
                       RefreshTokenAsync(userid, permissionType, partitionKey).Wait();
                }
                return Token;
            }
            catch
            {
                return null;
            }

            
        }

        private async Task RefreshTokenAsync(string userid, int permissionType, string? partitionKey = null)
        {
            string? tokenResponse = await _cosmosDbService.GetResourceTokenAsync(userid, permissionType, partitionKey);
            _expiryTime = DateTime.UtcNow.AddSeconds(_config.Value.TokenExpiryInSeconds); // Assuming token is valid for 60 minutes
            Token = tokenResponse;
            
        }
    }

}
