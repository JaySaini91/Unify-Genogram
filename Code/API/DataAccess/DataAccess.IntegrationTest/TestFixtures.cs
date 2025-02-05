
using DataAccess.Data;

using Genogram.Common.Models;

using FakeItEasy;

using Genogram.Common.Miscellaneous.Interfaces;
using ExRam.Gremlinq.Core.AspNet;
using ExRam.Gremlinq.Providers.Core;
using ExRam.Gremlinq.Providers.CosmosDb;
using ExRam.Gremlinq.Core;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;

using Microsoft.AspNetCore.Builder;
using ExRam.Gremlinq.Providers.CosmosDb.AspNet;
using ExRam.Gremlinq.Support.NewtonsoftJson;
using Genogram.Common.Miscellaneous;
using DataAccess.Options;
using Microsoft.Azure.Documents;
using Genogram.Common.Services;


namespace DataAccess.IntegrationTest
{
    public class TestFixtures : IDisposable
    {
        private readonly IGenogramDataStore _genogramDataStore;
        
        private readonly IMapper _mapper;
        private readonly  string _personID;
        private readonly  string _personGUID;
        public TestFixtures()
        {
            var builder = WebApplication.CreateBuilder();
            var configuration = builder.Configuration;
            
            var Host = configuration["CosmosDbSettings:Host"];
           
            var Database = configuration["CosmosDbSettings:DatabaseName"];
            var Container = configuration["CosmosDbSettings:ContainerName"];

            var inMemorySettings = new Dictionary<string, string> {
                                                                 {"CosmosDbSettings", "CosmosDbSettings"},
                                                                 {"CosmosDbSettings:Host", "eip-dev-cosmos-graph-ac.gremlin.cosmos.azure.com"},
                                                                 {"CosmosDbSettings:DatabaseName","eip-dev-genogram-db"},
                                                                 {"CosmosDbSettings:ContainerName","genogram-dev17"},
                                                                 {"CosmosDbSettings:PrimaryKey","9SAFL6tYIfDeE7w4CLoOOMVXp1TVOoWv72IfwOLkFuUarZpAwlzkDOA7qH14kT1P7dH9sHH9XuDUACDbmxWWiQ==" },
                                                                 {"CosmosDbSettings:Endpoint","https://eip-dev-cosmos-graph-ac.documents.azure.com:443/" }
    //...populate as needed for the test
                                                                  };
            //_genogramDataStore = A.Fake<IGenogramDataStore>();
            var conf = new ConfigurationBuilder()
                .AddInMemoryCollection(inMemorySettings).Build();

            var app = new ServiceCollection()
                    .Configure < CosmosDBConfiguration>(conf.GetSection("CosmosDbSettings"));
                       


            app.AddScoped<UserContext>()
                                .AddScoped<IMapper, Mapper>()
                                .AddScoped<ITokenService, TokenService>()
                                .AddScoped<GremlinQuerySourceFactory>()
                                .AddScoped<ICosmosDbService, CosmosDbService>()
                                .AddSingleton<IConfiguration>(new ConfigurationBuilder().Build());
          



            //var _g= app       .AddGremlinq(setup => setup
            //               .UseCosmosDb<DataAccess.Models.Vertex, DataAccess.Models.Edge>().Configure((config, section) => config.At<Vertex>("wss://" + Host + "/"
            //                                                       , Database
            //                                                       , Container)
            //                                                       .AuthenticateBy(PrimaryKey)
            //                                                       .WithPartitionKey(x => x.pk)
            //                                                       .UseNewtonsoftJson()
            //                                                       ))
            //       .BuildServiceProvider()
            //       .GetRequiredService<IGremlinQuerySource>();
            var serviceProvider = app.BuildServiceProvider();
            
            var tokenManager = serviceProvider.GetRequiredService<ITokenService>();
            var userContext = serviceProvider.GetRequiredService<UserContext>();

            userContext.UserId = "ca_svutukur@communities.qld.gov.au";
            userContext.PermissionMode = (PermissionMode) 2;
            //tokenManager.SetUserID("ca_svutukur@communities.qld.gov.au");
            //tokenManager.SetPermission(2);
            

            tokenManager.GetToken(userContext.UserId, (int)userContext.PermissionMode);

            var factory = new GremlinQuerySourceFactory(configuration, tokenManager,userContext);
            _genogramDataStore = new GenogramDataStore(factory);
            _mapper = A.Fake<IMapper>();
            _personGUID = "743cfffd-5ffb-ed11-8f6e-002248933de3";
            _personID = "9862145W";


        }
        public  string PersonGuid { get { return _personGUID; } }
        public  string PersonID { get { return _personID; } }
        public IGenogramDataStore genogramDS { get { return _genogramDataStore; } }
        public async void Dispose()
        {
            Guid _GUID = new Guid(_personGUID);


            var result = await _genogramDataStore.GetPersonByGUID(_GUID);
            if(result != null)
            {
                result = (PersonV)await _genogramDataStore.DeletePerson(_GUID);
            }
             
        }
    }
}
