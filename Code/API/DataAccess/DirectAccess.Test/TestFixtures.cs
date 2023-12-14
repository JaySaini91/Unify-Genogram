using DataAccess.Controllers;
using DataAccess.Data;
using Moq;
using Microsoft.AspNetCore.Mvc;
using DataAccess.Models;
using Microsoft.VisualBasic;
using System.Collections.ObjectModel;
using System.Collections.Generic;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using Gremlin.Net.Driver;
using FluentAssertions;
using FakeItEasy;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using NSubstitute;
using DataAccess.Controllers.Vertex;
using DataAccess.Miscellaneous.Interfaces;
using ExRam.Gremlinq.Core.AspNet;
using ExRam.Gremlinq.Providers.Core;
using ExRam.Gremlinq.Providers.CosmosDb;
using ExRam.Gremlinq.Core;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Configuration;
using ExRam.Gremlinq.Core.Models;
using Microsoft.AspNetCore.Builder;
using NSubstitute.ReturnsExtensions;
using Castle.DynamicProxy.Generators;
using DataAccess.Test;

namespace DataAccess.Test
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
            var PrimaryKey = Environment.GetEnvironmentVariable("Genogram_Password", EnvironmentVariableTarget.Machine);
            var Database = configuration["CosmosDbSettings:DatabaseName"];
            var Container = configuration["CosmosDbSettings:ContainerName"];
            //_genogramDataStore = A.Fake<IGenogramDataStore>();
            var _g = new ServiceCollection()
                    .AddSingleton<IConfiguration>(new ConfigurationBuilder()
                        //.AddInMemoryCollection(new Dictionary<string, string?>
                        //{
                        //{ "Gremlinq:CosmosDb:Uri", "ws://localhost:8182/" },
                        //{ "Gremlinq:CosmosDb:Database", "db" },
                        //{ "Gremlinq:CosmosDb:Graph", "collection" },
                        //{ "Gremlinq:CosmosDb:AuthKey", "yourAuthKey" }
                        //})
                        .Build())
                    .AddGremlinq(setup => setup
                            .UseCosmosDb<DataAccess.Models.Vertex, DataAccess.Models.Edge>((config, section) => config.At<Vertex>("wss://" + Host + "/"
                                                                    , Database
                                                                    , Container)
                                                                    .AuthenticateBy(PrimaryKey)
                                                                    .WithPartitionKey(x => x.pk)
                                                                    .UseNewtonsoftJson()
                                                                    ))
                    .BuildServiceProvider()
                    .GetRequiredService<IGremlinQuerySource>();


            _genogramDataStore = new GenogramDataStore(_g);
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
                result = (Person)await _genogramDataStore.DeletePerson(_GUID);
            }
             
        }
    }
}
