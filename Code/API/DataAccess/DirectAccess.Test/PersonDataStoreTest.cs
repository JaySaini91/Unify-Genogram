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
using DataAccess.Test.Miscellaneous;
using System.Diagnostics.Metrics;
using System.Security.AccessControl;
// Set the orderer


// Need to turn off test parallelization so we can validate the run order

[assembly: CollectionBehavior(DisableTestParallelization = true)]
namespace DirectAccess.IntegrationTest
{
    
    [TestCaseOrderer("DataAccess.Test.Miscellaneous.PriorityOrderer", "DataAccess.Test")]
    public class PersonDataStoreTest:IClassFixture<TestFixtures>
    {
  
        private readonly IGenogramDataStore _genogramDataStore;
        //private readonly IMapper _mapper;
        private readonly string _personID;
        private readonly string _personGUID;
        private int _counter = 0;

        public PersonDataStoreTest()
        {
            //var builder = WebApplication.CreateBuilder();
            //var configuration = builder.Configuration;
            //var Host = configuration["CosmosDbSettings:Host"];
            //var PrimaryKey = Environment.GetEnvironmentVariable("Genogram_Password", EnvironmentVariableTarget.Machine);
            //var Database = configuration["CosmosDbSettings:DatabaseName"];
            //var Container = configuration["CosmosDbSettings:ContainerName"];
            ////_genogramDataStore = A.Fake<IGenogramDataStore>();
            //var _g = new ServiceCollection()
            //        .AddSingleton<IConfiguration>(new ConfigurationBuilder()
            //            //.AddInMemoryCollection(new Dictionary<string, string?>
            //            //{
            //            //{ "Gremlinq:CosmosDb:Uri", "ws://localhost:8182/" },
            //            //{ "Gremlinq:CosmosDb:Database", "db" },
            //            //{ "Gremlinq:CosmosDb:Graph", "collection" },
            //            //{ "Gremlinq:CosmosDb:AuthKey", "yourAuthKey" }
            //            //})
            //            .Build())
            //        .AddGremlinq(setup => setup
            //                .UseCosmosDb<DataAccess.Models.Vertex, DataAccess.Models.Edge>((config, section) => config.At<DataAccess.Models.Vertex>("wss://" + Host + "/"
            //                                                        , Database
            //                                                        , Container)
            //                                                        .AuthenticateBy(PrimaryKey)
            //                                                        .WithPartitionKey(x => x.pk)
            //                                                        .UseNewtonsoftJson()
            //                                                        ))
            //        .BuildServiceProvider()
            //        .GetRequiredService<IGremlinQuerySource>();


            
            //_mapper = A.Fake<IMapper>();
            TestFixtures tf = new TestFixtures();
            _genogramDataStore = tf.genogramDS;
            _personGUID = tf.PersonGuid;
            _personID = tf.PersonID;


        }
        [Fact, TestPriority(1)]
        public async void PersonDataStore_InsertPerson_CreatePerson()
        {
            Person newPerson = new Person()
            {
                ID = new Guid(_personGUID),

                Name = "David Chan",
                Age = 24,
                Gender = "Male",
                Ethnicity = "Not Specified",
                CulturalStatus = "Neither Aboriginal nor Torres Strait Islander",
                PersonID = _personID,
                PrimaryAddress = "1 test street, sping season, qld -4322"
            };


            var result = await _genogramDataStore.CreatePerson(newPerson);

            var newPerson1 = await _genogramDataStore.GetPersonByGUID(newPerson.ID);
            Assert.NotNull(newPerson1);
             

        }

        [Fact, TestPriority(120)]
        
        public async void PersonDataStore_DropPerson_DeletePerson()
        {

            Guid _id = new Guid(_personGUID);
            IEnumerable<object> deleteResult;

           


            var result = await _genogramDataStore.GetPersonByGUID(_id);
            if (result != null)
            {
                deleteResult = await _genogramDataStore.DeletePerson(_id);
            }
           

            var newPerson1 = await _genogramDataStore.GetPersonByGUID(_id);
            Assert.Null(newPerson1);


        }
        [Fact, TestPriority(5)]
        public async void PersonDataStore_UpsertPerson_UpdateExistingPerson()
        {
            Guid _GUID = new Guid(_personGUID);
            int newAge = 21;
            var _person = await _genogramDataStore.GetPersonByGUID(_GUID);
            int oldage = (int)_person.Age;

            _person.Age = newAge;


            var result = await _genogramDataStore.UpdatePerson(_person);

            var _person1 = await _genogramDataStore.GetPersonByGUID(_GUID);
            int newage1 = (int)_person1.Age;

            Assert.Equal(newAge, newage1);

            result.Should().NotBeNull();
            result.Should().BeOfType<Person>();

        }

        [Fact, TestPriority(4)]
        public async void PersonDataStore_GetPerson_ReturnPersonHierarchy()
        {



            string _ID = _personID;


            object[] result = await _genogramDataStore.GetHierarchy(_ID);

            //Assert

            result.Should().NotBeNull();

        }


        [Fact, TestPriority(2)]
        public async void PersonDataStore_GetPersonbyid_ReturnPerson()
        {
            string _ID = _personID;


            var result = await _genogramDataStore.GetPersonById(_ID);

            //Assert

            result.Should().NotBeNull();
            result.Should().BeOfType<Person[]>();
        }
        [Fact, TestPriority(3)]
        public async void PersonDataStore_GetPersonbyGUID_ReturnPerson()
        {
            Guid _GUID = new Guid(_personGUID);


            var result = await _genogramDataStore.GetPersonByGUID(_GUID);

            //Assert

            result.Should().NotBeNull();
            result.Should().BeOfType<Person>();
        }

        
      

    }

    }
